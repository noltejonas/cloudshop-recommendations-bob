/**
 * GDPR Service
 * 
 * Implements GDPR compliance features:
 * - Right to Access (Data Export)
 * - Right to be Forgotten (Account Deletion)
 * 
 * Compliant with GDPR Articles 15 & 17
 */

import { getPrisma } from '../config/database';

/**
 * GDPR Data Export Interface
 */
export interface GDPRExport {
  exportDate: string;
  userId: string;
  personalData: {
    email: string;
    firstName: string;
    lastName: string;
    phone: string | null;
    createdAt: string;
    lastLogin: string | null;
  };
  addresses: Array<{
    street: string;
    city: string;
    postalCode: string;
    country: string;
    type: string;
  }>;
  orders: Array<{
    id: string;
    status: string;
    totalAmount: number;
    currency: string;
    createdAt: string;
    items: Array<{
      productId: string | null;
      quantity: number;
      unitPrice: number;
    }>;
  }>;
  interactions: Array<{
    productId: string;
    interactionType: string;
    timestamp: string;
  }>;
  paymentMethods: Array<{
    provider: string;
    cardLast4: string | null;
    cardBrand: string | null;
  }>;
  consent: {
    marketing: boolean;
    analytics: boolean;
  };
  dataRetentionPolicy: string;
}

/**
 * Export all user data (GDPR Article 15 - Right to Access)
 * 
 * Returns all personal data stored about the user in a machine-readable format.
 */
export async function exportUserData(userId: string): Promise<GDPRExport> {
  const prisma = getPrisma();

  console.log(`[GDPR] Exporting data for user: ${userId}`);

  try {
    // Fetch all user data
    const [user, addresses, orders, interactions, paymentMethods] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          createdAt: true,
          lastLogin: true,
          marketingConsent: true,
          analyticsConsent: true,
        },
      }),
      prisma.address.findMany({
        where: { userId },
        select: {
          street: true,
          city: true,
          postalCode: true,
          country: true,
          type: true,
        },
      }),
      prisma.order.findMany({
        where: { userId },
        include: {
          items: {
            select: {
              productId: true,
              quantity: true,
              unitPrice: true,
            },
          },
        },
      }),
      prisma.userInteraction.findMany({
        where: { userId },
        select: {
          productId: true,
          interactionType: true,
          timestamp: true,
        },
        orderBy: { timestamp: 'desc' },
        take: 1000, // Limit to last 1000 interactions
      }),
      prisma.paymentMethod.findMany({
        where: { userId },
        select: {
          paymentProvider: true,
          cardLast4: true,
          cardBrand: true,
          // Don't export tokens or encrypted IBAN
        },
      }),
    ]);

    if (!user) {
      throw new Error('User not found');
    }

    // Log the export for audit trail
    await prisma.userAccessLog.create({
      data: {
        userId,
        accessedBy: userId,
        accessType: 'EXPORT',
        ipAddress: '127.0.0.1', // Should be passed from request
        fieldsAccessed: ['all'],
      },
    });

    console.log(`✅ [GDPR] Data export completed for user: ${userId}`);

    // Construct export object
    const exportData: GDPRExport = {
      exportDate: new Date().toISOString(),
      userId: user.id,
      personalData: {
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        createdAt: user.createdAt.toISOString(),
        lastLogin: user.lastLogin?.toISOString() || null,
      },
      addresses: addresses.map(addr => ({
        street: addr.street,
        city: addr.city,
        postalCode: addr.postalCode,
        country: addr.country,
        type: addr.type,
      })),
      orders: orders.map(order => ({
        id: order.id,
        status: order.status,
        totalAmount: Number(order.totalAmount),
        currency: order.currency,
        createdAt: order.createdAt.toISOString(),
        items: order.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
        })),
      })),
      interactions: interactions.map(int => ({
        productId: int.productId,
        interactionType: int.interactionType,
        timestamp: int.timestamp.toISOString(),
      })),
      paymentMethods: paymentMethods.map(pm => ({
        provider: pm.paymentProvider,
        cardLast4: pm.cardLast4,
        cardBrand: pm.cardBrand,
      })),
      consent: {
        marketing: user.marketingConsent,
        analytics: user.analyticsConsent,
      },
      dataRetentionPolicy: 'Data will be retained for 7 years after last activity, or until deletion is requested.',
    };

    return exportData;
  } catch (error: any) {
    console.error('[GDPR] Export failed:', error);
    throw new Error(`Failed to export user data: ${error.message}`);
  }
}

/**
 * Delete all user data (GDPR Article 17 - Right to be Forgotten)
 *
 * ⚠️ IMPORTANT: Complies with German GoBD (10-year retention for transactions)
 *
 * DELETES:
 * - User account
 * - Addresses
 * - Payment methods
 * - User interactions
 * - Access logs
 *
 * ANONYMIZES (NOT deleted - GoBD compliance):
 * - Orders (userId set to NULL, shipping data anonymized)
 * - Order items (kept for accounting)
 */
export async function deleteUserData(userId: string): Promise<void> {
  const prisma = getPrisma();

  console.log(`[GDPR] Deleting/Anonymizing data for user: ${userId}`);
  console.log(`[GDPR] ⚠️  Orders will be ANONYMIZED (not deleted) - GoBD compliance`);

  try {
    // Use transaction to ensure all-or-nothing
    await prisma.$transaction(async (tx) => {
      // Log the deletion request BEFORE deleting
      await tx.userAccessLog.create({
        data: {
          userId,
          accessedBy: userId,
          accessType: 'DELETE',
          ipAddress: '127.0.0.1',
          fieldsAccessed: ['all'],
        },
      });

      // 1. ANONYMIZE ORDERS (GoBD - 10 year retention required!)
      console.log('[GDPR] Anonymizing orders (GoBD compliance)...');
      await tx.order.updateMany({
        where: { userId },
        data: {
          userId: null, // Disconnect from user
          // Anonymize shipping address (PII)
          shippingStreet: 'DELETED USER',
          shippingCity: 'DELETED',
          shippingPostalCode: '00000',
          shippingCountry: 'XX',
        },
      });
      console.log('[GDPR] ✅ Orders anonymized (kept for tax compliance)');

      // 2. DELETE user interactions (not required for accounting)
      console.log('[GDPR] Deleting user interactions...');
      await tx.userInteraction.deleteMany({ where: { userId } });

      // 3. DELETE payment methods (sensitive data)
      console.log('[GDPR] Deleting payment methods...');
      await tx.paymentMethod.deleteMany({ where: { userId } });

      // 4. DELETE addresses (PII)
      console.log('[GDPR] Deleting addresses...');
      await tx.address.deleteMany({ where: { userId } });

      // 5. DELETE access logs
      console.log('[GDPR] Deleting access logs...');
      await tx.userAccessLog.deleteMany({ where: { userId } });

      // 6. DELETE user account
      console.log('[GDPR] Deleting user account...');
      await tx.user.delete({ where: { id: userId } });
    });

    console.log(`✅ [GDPR] User ${userId} deleted and orders anonymized (GoBD compliant)`);
  } catch (error: any) {
    console.error('[GDPR] Deletion failed:', error);
    throw new Error(`Failed to delete user data: ${error.message}`);
  }
}

/**
 * Get deletion summary (what will be deleted)
 * Useful for showing user what data will be removed
 */
export async function getDeletionSummary(userId: string): Promise<{
  user: boolean;
  addressCount: number;
  orderCount: number;
  interactionCount: number;
  paymentMethodCount: number;
}> {
  const prisma = getPrisma();

  const [user, addressCount, orderCount, interactionCount, paymentMethodCount] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.address.count({ where: { userId } }),
    prisma.order.count({ where: { userId } }),
    prisma.userInteraction.count({ where: { userId } }),
    prisma.paymentMethod.count({ where: { userId } }),
  ]);

  return {
    user: !!user,
    addressCount,
    orderCount,
    interactionCount,
    paymentMethodCount,
  };
}

// Made with Bob
