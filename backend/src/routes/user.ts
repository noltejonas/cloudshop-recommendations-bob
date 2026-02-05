/**
 * User Routes
 * 
 * Handles user-related operations including GDPR compliance.
 */

import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { exportUserData, deleteUserData, getDeletionSummary } from '../services/gdprService';

const router = Router();

/**
 * GET /api/users/:userId/export
 * Export all user data (GDPR Article 15 - Right to Access)
 * 
 * Returns all personal data in JSON format.
 * User can only export their own data.
 * 
 * Headers:
 * Authorization: Bearer <token>
 * 
 * Response:
 * {
 *   "exportDate": "2026-01-29T10:00:00.000Z",
 *   "userId": "uuid",
 *   "personalData": { ... },
 *   "addresses": [ ... ],
 *   "orders": [ ... ],
 *   ...
 * }
 */
router.get('/:userId/export', authenticate, async (req: AuthRequest, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.userId;

    // Authorization: Users can only export their own data
    if (currentUserId !== userId) {
      res.status(403).json({
        error: 'Access denied',
        message: 'You can only export your own data',
      });
      return;
    }

    console.log(`[GDPR] Data export requested by user: ${userId}`);

    // Export user data
    const exportData = await exportUserData(userId);

    // Set headers for file download
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="user_data_${userId}_${Date.now()}.json"`);

    res.status(200).json(exportData);
  } catch (error: any) {
    console.error('[GDPR] Export error:', error);

    res.status(500).json({
      error: 'Data export failed',
      message: error.message,
    });
  }
});

/**
 * GET /api/users/:userId/deletion-summary
 * Get summary of what will be deleted
 * 
 * Shows user what data will be removed before actual deletion.
 * 
 * Headers:
 * Authorization: Bearer <token>
 * 
 * Response:
 * {
 *   "user": true,
 *   "addressCount": 2,
 *   "orderCount": 5,
 *   "interactionCount": 150,
 *   "paymentMethodCount": 1
 * }
 */
router.get('/:userId/deletion-summary', authenticate, async (req: AuthRequest, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.userId;

    // Authorization check
    if (currentUserId !== userId) {
      res.status(403).json({
        error: 'Access denied',
        message: 'You can only view your own data',
      });
      return;
    }

    const summary = await getDeletionSummary(userId);

    res.status(200).json(summary);
  } catch (error: any) {
    console.error('[GDPR] Deletion summary error:', error);

    res.status(500).json({
      error: 'Failed to get deletion summary',
      message: error.message,
    });
  }
});

/**
 * DELETE /api/users/:userId
 * Delete user account (GDPR Article 17 - Right to be Forgotten)
 * 
 * Permanently deletes ALL user data from the database.
 * This action is IRREVERSIBLE.
 * 
 * Headers:
 * Authorization: Bearer <token>
 * 
 * Response:
 * {
 *   "message": "Account and all associated data permanently deleted",
 *   "deletedAt": "2026-01-29T10:00:00.000Z"
 * }
 */
router.delete('/:userId', authenticate, async (req: AuthRequest, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.userId;

    // Authorization: Users can only delete their own account
    if (currentUserId !== userId) {
      res.status(403).json({
        error: 'Access denied',
        message: 'You can only delete your own account',
      });
      return;
    }

    console.log(`[GDPR] Account deletion requested by user: ${userId}`);

    // Delete all user data
    await deleteUserData(userId);

    console.log(`✅ [GDPR] Account ${userId} permanently deleted`);

    res.status(200).json({
      message: 'Account and all associated data permanently deleted',
      deletedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('[GDPR] Deletion error:', error);

    res.status(500).json({
      error: 'Account deletion failed',
      message: error.message,
    });
  }
});

export default router;

// Made with Bob
