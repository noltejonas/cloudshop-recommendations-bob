/**
 * Seed Script for Recommendation Engine Testing
 * 
 * Creates:
 * - 10 Users
 * - 20 Products (Electronics, Books, Clothing, Home)
 * - Orders with overlapping products to test collaborative filtering
 * 
 * Run: npm run seed:recommendations
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// Product categories for realistic data
const PRODUCTS = [
  // Electronics (5)
  { sku: 'ELEC-001', name: 'Wireless Headphones', category: 'Electronics', price: 79.99, description: 'Noise-cancelling Bluetooth headphones', imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80' },
  { sku: 'ELEC-002', name: 'Smart Watch', category: 'Electronics', price: 199.99, description: 'Fitness tracking smartwatch', imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80' },
  { sku: 'ELEC-003', name: 'Laptop Stand', category: 'Electronics', price: 39.99, description: 'Ergonomic aluminum laptop stand', imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80' },
  { sku: 'ELEC-004', name: 'USB-C Hub', category: 'Electronics', price: 49.99, description: '7-in-1 USB-C multiport adapter', imageUrl: 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=800&q=80' },
  { sku: 'ELEC-005', name: 'Wireless Mouse', category: 'Electronics', price: 29.99, description: 'Ergonomic wireless mouse', imageUrl: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80' },
  
  // Books (5)
  { sku: 'BOOK-001', name: 'Clean Code', category: 'Books', price: 34.99, description: 'A Handbook of Agile Software Craftsmanship', imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80' },
  { sku: 'BOOK-002', name: 'Design Patterns', category: 'Books', price: 44.99, description: 'Elements of Reusable Object-Oriented Software', imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80' },
  { sku: 'BOOK-003', name: 'The Pragmatic Programmer', category: 'Books', price: 39.99, description: 'Your Journey to Mastery', imageUrl: 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=800&q=80' },
  { sku: 'BOOK-004', name: 'Refactoring', category: 'Books', price: 42.99, description: 'Improving the Design of Existing Code', imageUrl: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800&q=80' },
  { sku: 'BOOK-005', name: 'Domain-Driven Design', category: 'Books', price: 49.99, description: 'Tackling Complexity in the Heart of Software', imageUrl: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&q=80' },
  
  // Clothing (5)
  { sku: 'CLTH-001', name: 'Cotton T-Shirt', category: 'Clothing', price: 19.99, description: 'Comfortable cotton t-shirt', imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80' },
  { sku: 'CLTH-002', name: 'Denim Jeans', category: 'Clothing', price: 59.99, description: 'Classic fit denim jeans', imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80' },
  { sku: 'CLTH-003', name: 'Running Shoes', category: 'Clothing', price: 89.99, description: 'Lightweight running shoes', imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80' },
  { sku: 'CLTH-004', name: 'Hoodie', category: 'Clothing', price: 49.99, description: 'Warm fleece hoodie', imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80' },
  { sku: 'CLTH-005', name: 'Baseball Cap', category: 'Clothing', price: 24.99, description: 'Adjustable baseball cap', imageUrl: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&q=80' },
  
  // Home (5)
  { sku: 'HOME-001', name: 'Coffee Maker', category: 'Home', price: 79.99, description: 'Programmable drip coffee maker', imageUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&q=80' },
  { sku: 'HOME-002', name: 'Desk Lamp', category: 'Home', price: 34.99, description: 'LED desk lamp with USB charging', imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80' },
  { sku: 'HOME-003', name: 'Water Bottle', category: 'Home', price: 19.99, description: 'Insulated stainless steel bottle', imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80' },
  { sku: 'HOME-004', name: 'Plant Pot Set', category: 'Home', price: 29.99, description: 'Set of 3 ceramic plant pots', imageUrl: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&q=80' },
  { sku: 'HOME-005', name: 'Throw Blanket', category: 'Home', price: 39.99, description: 'Soft fleece throw blanket', imageUrl: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&q=80' },
];

const USERS = [
  { email: 'alice@example.com', firstName: 'Alice', lastName: 'Anderson' },
  { email: 'bob@example.com', firstName: 'Bob', lastName: 'Brown' },
  { email: 'charlie@example.com', firstName: 'Charlie', lastName: 'Chen' },
  { email: 'diana@example.com', firstName: 'Diana', lastName: 'Davis' },
  { email: 'eve@example.com', firstName: 'Eve', lastName: 'Evans' },
  { email: 'frank@example.com', firstName: 'Frank', lastName: 'Fischer' },
  { email: 'grace@example.com', firstName: 'Grace', lastName: 'Garcia' },
  { email: 'henry@example.com', firstName: 'Henry', lastName: 'Harris' },
  { email: 'iris@example.com', firstName: 'Iris', lastName: 'Ivanov' },
  { email: 'jack@example.com', firstName: 'Jack', lastName: 'Johnson' },
];

/**
 * Create overlapping purchase patterns for collaborative filtering
 * 
 * Pattern Design:
 * - Tech enthusiasts: Buy electronics + programming books
 * - Fitness fans: Buy running shoes + water bottle + smart watch
 * - Home workers: Buy desk items + coffee maker + books
 * - Fashion lovers: Buy clothing items together
 */
const PURCHASE_PATTERNS = [
  // Alice: Tech enthusiast
  { userIndex: 0, productIndices: [0, 1, 3, 4, 5, 6] }, // Headphones, Watch, Hub, Mouse, Clean Code, Design Patterns
  
  // Bob: Tech enthusiast (similar to Alice)
  { userIndex: 1, productIndices: [0, 3, 4, 5, 7] }, // Headphones, Hub, Mouse, Clean Code, Pragmatic Programmer
  
  // Charlie: Fitness fan
  { userIndex: 2, productIndices: [1, 12, 17] }, // Smart Watch, Running Shoes, Water Bottle
  
  // Diana: Fitness fan (similar to Charlie)
  { userIndex: 3, productIndices: [1, 12, 13, 17] }, // Smart Watch, Running Shoes, Hoodie, Water Bottle
  
  // Eve: Home worker
  { userIndex: 4, productIndices: [2, 15, 16, 6, 8] }, // Laptop Stand, Coffee Maker, Desk Lamp, Design Patterns, Refactoring
  
  // Frank: Home worker (similar to Eve)
  { userIndex: 5, productIndices: [2, 15, 16, 7, 9] }, // Laptop Stand, Coffee Maker, Desk Lamp, Pragmatic Programmer, DDD
  
  // Grace: Fashion lover
  { userIndex: 6, productIndices: [10, 11, 13, 14] }, // T-Shirt, Jeans, Hoodie, Cap
  
  // Henry: Fashion lover (similar to Grace)
  { userIndex: 7, productIndices: [10, 11, 12, 14] }, // T-Shirt, Jeans, Running Shoes, Cap
  
  // Iris: Home decorator
  { userIndex: 8, productIndices: [16, 18, 19] }, // Desk Lamp, Plant Pots, Throw Blanket
  
  // Jack: Mixed buyer (creates cross-category connections)
  { userIndex: 9, productIndices: [0, 5, 10, 15, 17] }, // Headphones, Clean Code, T-Shirt, Coffee Maker, Water Bottle
];

async function main() {
  console.log('🌱 Starting seed process...\n');

  // Clean existing data
  console.log('🧹 Cleaning existing data...');
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.userInteraction.deleteMany();
  await prisma.paymentMethod.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();
  console.log('✅ Cleaned existing data\n');

  // Create users
  console.log('👥 Creating 10 users...');
  const passwordHash = await bcrypt.hash('Test123!', 10);
  const createdUsers: Array<{ id: string; email: string; firstName: string; lastName: string }> = [];
  
  for (const userData of USERS) {
    const user = await prisma.user.create({
      data: {
        email: userData.email,
        passwordHash,
        firstName: userData.firstName,
        lastName: userData.lastName,
        marketingConsent: true,
        analyticsConsent: true,
      },
    });
    createdUsers.push(user);
    console.log(`  ✓ Created user: ${user.email}`);
  }
  console.log(`✅ Created ${createdUsers.length} users\n`);

  // Create products
  console.log('📦 Creating 20 products...');
  const createdProducts: Array<{ id: string; name: string; price: number }> = [];
  
  for (const productData of PRODUCTS) {
    const product = await prisma.product.create({
      data: {
        sku: productData.sku,
        name: productData.name,
        description: productData.description,
        price: productData.price,
        category: productData.category,
        imageUrl: productData.imageUrl,
        stockQuantity: 100,
        isActive: true,
      },
    });
    createdProducts.push(product);
    console.log(`  ✓ Created product: ${product.name} ($${product.price})`);
  }
  console.log(`✅ Created ${createdProducts.length} products\n`);

  // Create orders with overlapping patterns
  console.log('🛒 Creating orders with collaborative filtering patterns...');
  let orderCount = 0;
  
  for (const pattern of PURCHASE_PATTERNS) {
    const user = createdUsers[pattern.userIndex];
    const products = pattern.productIndices.map(i => createdProducts[i]);
    
    // Create order
    const order = await prisma.order.create({
      data: {
        user: {
          connect: { id: user.id },
        },
        status: 'DELIVERED', // OrderStatus enum: PENDING, PAID, PROCESSING, SHIPPED, DELIVERED, CANCELLED, REFUNDED
        totalAmount: products.reduce((sum, p) => sum + Number(p.price), 0),
        shippingStreet: `${Math.floor(Math.random() * 999) + 1} Main St`,
        shippingCity: 'Berlin',
        shippingPostalCode: '10115',
        shippingCountry: 'DE',
        items: {
          create: products.map(product => ({
            product: {
              connect: { id: product.id },
            },
            quantity: 1,
            unitPrice: product.price,
            totalPrice: product.price, // quantity * unitPrice
          })),
        },
      },
      include: {
        items: true,
      },
    });
    
    orderCount++;
    console.log(`  ✓ Order ${orderCount}: ${user.firstName} bought ${products.length} products (${products.map(p => p.name).join(', ')})`);
  }
  
  console.log(`✅ Created ${orderCount} orders with overlapping patterns\n`);

  // Summary
  console.log('📊 Seed Summary:');
  console.log(`  - Users: ${createdUsers.length}`);
  console.log(`  - Products: ${createdProducts.length}`);
  console.log(`  - Orders: ${orderCount}`);
  console.log(`  - Total Order Items: ${PURCHASE_PATTERNS.reduce((sum, p) => sum + p.productIndices.length, 0)}`);
  console.log('\n✨ Seed completed successfully!');
  console.log('\n💡 Test the recommendation engine:');
  console.log('   - Alice bought tech items → Should recommend programming books');
  console.log('   - Charlie bought fitness items → Should recommend hoodie/water bottle');
  console.log('   - Eve bought home office items → Should recommend books/coffee maker');
  console.log('\n🔐 All users have password: Test123!');
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

// Made with Bob
