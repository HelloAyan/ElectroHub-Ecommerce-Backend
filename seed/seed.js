const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: '../.env' });

const User = require('../models/User');
const Product = require('../models/Product');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/electrohub';

const products = [
  // Mobiles
  {
    name: 'iPhone 15 Pro Max',
    description: 'Apple iPhone 15 Pro Max with A17 Pro chip, 48MP camera system, titanium design, and USB-C connectivity. Features ProMotion 120Hz display and all-day battery life.',
    price: 149999,
    originalPrice: 159999,
    brand: 'Apple',
    category: 'mobile',
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600',
      'https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=600',
    ],
    stock: 25,
    isFeatured: true,
    specifications: { Display: '6.7" Super Retina XDR', Processor: 'A17 Pro', RAM: '8GB', Storage: '256GB', Battery: '4422mAh', OS: 'iOS 17' },
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Samsung Galaxy S24 Ultra with Snapdragon 8 Gen 3, 200MP camera, built-in S Pen, and AI-powered features. The ultimate Android flagship.',
    price: 134999,
    originalPrice: 144999,
    brand: 'Samsung',
    category: 'mobile',
    images: [
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600',
      'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600',
    ],
    stock: 30,
    isFeatured: true,
    specifications: { Display: '6.8" Dynamic AMOLED 2X', Processor: 'Snapdragon 8 Gen 3', RAM: '12GB', Storage: '256GB', Battery: '5000mAh', OS: 'Android 14' },
  },
  {
    name: 'Google Pixel 8 Pro',
    description: 'Google Pixel 8 Pro with Google Tensor G3 chip, 50MP triple camera, 7 years of updates, and advanced AI photography features.',
    price: 89999,
    originalPrice: 99999,
    brand: 'Google',
    category: 'mobile',
    images: [
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600',
    ],
    stock: 20,
    isFeatured: false,
    specifications: { Display: '6.7" LTPO OLED', Processor: 'Google Tensor G3', RAM: '12GB', Storage: '128GB', Battery: '5050mAh', OS: 'Android 14' },
  },
  {
    name: 'OnePlus 12',
    description: 'OnePlus 12 with Snapdragon 8 Gen 3, Hasselblad camera, 100W fast charging, and 5400mAh battery. Premium performance at a competitive price.',
    price: 69999,
    originalPrice: 74999,
    brand: 'OnePlus',
    category: 'mobile',
    images: [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600',
    ],
    stock: 40,
    isFeatured: false,
    specifications: { Display: '6.82" LTPO AMOLED', Processor: 'Snapdragon 8 Gen 3', RAM: '12GB', Storage: '256GB', Battery: '5400mAh', OS: 'Android 14' },
  },
  {
    name: 'Xiaomi 14 Ultra',
    description: 'Xiaomi 14 Ultra with Leica optics, 1-inch camera sensor, Snapdragon 8 Gen 3, and 90W wireless charging. Photography powerhouse.',
    price: 79999,
    originalPrice: 84999,
    brand: 'Xiaomi',
    category: 'mobile',
    images: [
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=600',
    ],
    stock: 15,
    isFeatured: true,
    specifications: { Display: '6.73" LTPO AMOLED', Processor: 'Snapdragon 8 Gen 3', RAM: '16GB', Storage: '512GB', Battery: '5000mAh', OS: 'Android 14' },
  },

  // Laptops
  {
    name: 'MacBook Pro 16" M3 Max',
    description: 'Apple MacBook Pro 16" with M3 Max chip, up to 128GB unified memory, stunning Liquid Retina XDR display, and 22-hour battery life. Professional powerhouse.',
    price: 299999,
    originalPrice: 319999,
    brand: 'Apple',
    category: 'laptop',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=600',
    ],
    stock: 10,
    isFeatured: true,
    specifications: { Processor: 'Apple M3 Max', RAM: '36GB', Storage: '1TB SSD', Display: '16.2" Liquid Retina XDR', Battery: '22 hours', OS: 'macOS Sonoma' },
  },
  {
    name: 'Dell XPS 15',
    description: 'Dell XPS 15 with Intel Core i9-13900H, NVIDIA RTX 4070, OLED display, and premium build quality. The definitive Windows laptop for creators.',
    price: 189999,
    originalPrice: 199999,
    brand: 'Dell',
    category: 'laptop',
    images: [
      'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600',
    ],
    stock: 12,
    isFeatured: true,
    specifications: { Processor: 'Intel Core i9-13900H', RAM: '32GB DDR5', Storage: '1TB NVMe SSD', Display: '15.6" 3.5K OLED', GPU: 'NVIDIA RTX 4070', OS: 'Windows 11' },
  },
  {
    name: 'ASUS ROG Zephyrus G14',
    description: 'ASUS ROG Zephyrus G14 gaming laptop with AMD Ryzen 9 7940HS, RTX 4060, and mini-LED display. Compact powerhouse for gaming and content creation.',
    price: 159999,
    originalPrice: 169999,
    brand: 'ASUS',
    category: 'laptop',
    images: [
      'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600',
    ],
    stock: 8,
    isFeatured: false,
    specifications: { Processor: 'AMD Ryzen 9 7940HS', RAM: '16GB DDR5', Storage: '512GB NVMe SSD', Display: '14" QHD+ 165Hz', GPU: 'NVIDIA RTX 4060', OS: 'Windows 11' },
  },
  {
    name: 'Lenovo ThinkPad X1 Carbon',
    description: 'Lenovo ThinkPad X1 Carbon Gen 11 — the ultimate business ultrabook. Military-grade durability, Intel Core i7, and legendary ThinkPad keyboard.',
    price: 149999,
    originalPrice: 159999,
    brand: 'Lenovo',
    category: 'laptop',
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600',
    ],
    stock: 15,
    isFeatured: false,
    specifications: { Processor: 'Intel Core i7-1365U', RAM: '16GB LPDDR5', Storage: '512GB SSD', Display: '14" IPS 2.8K', Battery: '15 hours', OS: 'Windows 11 Pro' },
  },
  {
    name: 'HP Spectre x360 14',
    description: 'HP Spectre x360 14 convertible laptop with Intel Core Ultra 7, OLED touchscreen, and versatile 360-degree hinge. Elegance meets performance.',
    price: 139999,
    originalPrice: 149999,
    brand: 'HP',
    category: 'laptop',
    images: [
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600',
    ],
    stock: 10,
    isFeatured: true,
    specifications: { Processor: 'Intel Core Ultra 7', RAM: '16GB', Storage: '1TB SSD', Display: '14" 2.8K OLED Touch', Battery: '17 hours', OS: 'Windows 11' },
  },

  // Headphones
  {
    name: 'Sony WH-1000XM5',
    description: 'Sony WH-1000XM5 industry-leading wireless noise canceling headphones. 30-hour battery, multipoint connection, and crystal-clear call quality.',
    price: 34999,
    originalPrice: 39999,
    brand: 'Sony',
    category: 'headphone',
    images: [
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
    ],
    stock: 50,
    isFeatured: true,
    specifications: { Type: 'Over-ear', 'Noise Canceling': 'Yes (ANC)', Battery: '30 hours', Connectivity: 'Bluetooth 5.2', Driver: '30mm', Weight: '250g' },
  },
  {
    name: 'Apple AirPods Pro (3rd Gen)',
    description: 'Apple AirPods Pro with H2 chip, Adaptive Audio, Transparency mode, and personalized Spatial Audio. Up to 30 hours total listening time.',
    price: 29999,
    originalPrice: 32999,
    brand: 'Apple',
    category: 'headphone',
    images: [
      'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=600',
    ],
    stock: 60,
    isFeatured: true,
    specifications: { Type: 'In-ear TWS', 'Noise Canceling': 'Active Noise Cancellation', Battery: '30 hours (with case)', Connectivity: 'Bluetooth 5.3', Chip: 'H2', 'Water Resistance': 'IP54' },
  },
  {
    name: 'Bose QuietComfort 45',
    description: 'Bose QuietComfort 45 with world-class noise cancellation, TriPort acoustic architecture, and 24-hour battery. The comfort king of headphones.',
    price: 27999,
    originalPrice: 31999,
    brand: 'Bose',
    category: 'headphone',
    images: [
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600',
    ],
    stock: 35,
    isFeatured: false,
    specifications: { Type: 'Over-ear', 'Noise Canceling': 'QuietComfort ANC', Battery: '24 hours', Connectivity: 'Bluetooth 5.1', Weight: '238g' },
  },
  {
    name: 'Sennheiser Momentum 4',
    description: 'Sennheiser Momentum 4 Wireless with 60-hour battery, adaptive noise cancellation, and premium sound tuned for audiophiles.',
    price: 32999,
    originalPrice: 36999,
    brand: 'Sennheiser',
    category: 'headphone',
    images: [
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600',
    ],
    stock: 20,
    isFeatured: false,
    specifications: { Type: 'Over-ear', 'Noise Canceling': 'Adaptive ANC', Battery: '60 hours', Connectivity: 'Bluetooth 5.2', Driver: '42mm' },
  },
  {
    name: 'Jabra Evolve2 85',
    description: 'Jabra Evolve2 85 professional headset with advanced ANC, 8-mic call performance, and 37-hour battery. Perfect for remote work professionals.',
    price: 39999,
    originalPrice: 44999,
    brand: 'Jabra',
    category: 'headphone',
    images: [
      'https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=600',
    ],
    stock: 15,
    isFeatured: false,
    specifications: { Type: 'Over-ear', 'Noise Canceling': 'Advanced Hybrid ANC', Battery: '37 hours', Connectivity: 'Bluetooth 5.0 + USB', Microphones: '8-mic array' },
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create Super Admin
    const superAdmin = await User.create({
      name: 'Super Admin',
      email: 'superadmin@example.com',
      password: 'SuperAdmin123',
      role: 'super_admin',
      isActive: true,
    });
    console.log('👑 Super Admin created: superadmin@example.com / SuperAdmin123');

    // Create sample admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Admin123456',
      role: 'admin',
      createdBy: superAdmin._id,
    });
    console.log('🔧 Admin created: admin@example.com / Admin123456');

    // Create sample moderator
    await User.create({
      name: 'Moderator User',
      email: 'moderator@example.com',
      password: 'Mod123456',
      role: 'moderator',
      createdBy: superAdmin._id,
    });
    console.log('🛡️  Moderator created: moderator@example.com / Mod123456');

    // Create sample user
    await User.create({
      name: 'Test User',
      email: 'user@example.com',
      password: 'User123456',
      role: 'user',
    });
    console.log('👤 Test User created: user@example.com / User123456');

    // Seed products — use save() individually so pre('save') hook runs and generates slug
    console.log('📦 Seeding products...');
    for (const p of products) {
      const product = new Product({ ...p, createdBy: admin._id });
      await product.save();
    }
    console.log(`📦 ${products.length} products seeded`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('   Super Admin: superadmin@example.com / SuperAdmin123');
    console.log('   Admin:       admin@example.com / Admin123456');
    console.log('   Moderator:   moderator@example.com / Mod123456');
    console.log('   User:        user@example.com / User123456');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDB();