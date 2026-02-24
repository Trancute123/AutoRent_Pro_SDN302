// Seed script để tạo dữ liệu test - VinFast Edition
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

import User from "./models/User.js";
import Car from "./models/Car.js";
import Booking from "./models/Booking.js";
import Contract from "./models/Contract.js";

const MONGODB_URI = process.env.MONGO_URI;
if (!MONGODB_URI) throw new Error("Missing MONGO_URI in .env");

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    await Contract.deleteMany({});
    await Booking.deleteMany({});
    await Car.deleteMany({});
    await User.deleteMany({});
    console.log("🗑️  Cleared existing data");

    // Create Admin
    const admin = await User.create({
      name: "Admin AutoRent",
      email: "admin@autorent.vn",
      password: "admin123",
      phone: "0901234567",
      role: "admin",
      dateOfBirth: new Date("1990-01-01"),
      isActive: true,
    });
    console.log("👤 Created admin:", admin.email);

    // Create Owners
    const owner1 = await User.create({
      name: "Nguyễn Văn Minh",
      email: "owner1@autorent.vn",
      password: "owner123",
      phone: "0912345678",
      role: "owner",
      dateOfBirth: new Date("1985-05-15"),
      isActive: true,
    });

    const owner2 = await User.create({
      name: "Trần Thị Hương",
      email: "owner2@autorent.vn",
      password: "owner123",
      phone: "0923456789",
      role: "owner",
      dateOfBirth: new Date("1988-08-20"),
      isActive: true,
    });

    const owner3 = await User.create({
      name: "VinFast Rental HCM",
      email: "vinfast@autorent.vn",
      password: "owner123",
      phone: "0934567890",
      role: "owner",
      dateOfBirth: new Date("1990-01-01"),
      isActive: true,
    });
    console.log("👥 Created 3 owners");

    // Create Customers
    const customer1 = await User.create({
      name: "Lê Văn Tùng",
      email: "customer1@autorent.vn",
      password: "cust123",
      phone: "0945678901",
      role: "customer",
      dateOfBirth: new Date("1995-03-10"),
      isActive: true,
    });

    const customer2 = await User.create({
      name: "Phạm Thị Mai",
      email: "customer2@autorent.vn",
      password: "cust123",
      phone: "0956789012",
      role: "customer",
      dateOfBirth: new Date("1998-12-25"),
      isActive: true,
    });
    console.log("👥 Created 2 customers");

    // Create Cars - VinFast Collection
    const cars = await Car.insertMany([
      // === VINFAST ELECTRIC CARS ===
      {
        brand: "VinFast",
        model: "VF e34",
        year: 2024,
        licensePlate: "51F-001.23",
        seats: 5,
        transmission: "automatic",
        fuelType: "electric",
        pricePerDay: 850000,
        description:
          "VinFast VF e34 - SUV điện cỡ nhỏ, phạm vi 285km, sạc nhanh 80% trong 18 phút. Phù hợp di chuyển nội thành.",
        images: ["/images/cars/vinfast-vfe34.jpg"],
        location: "TP. Hồ Chí Minh",
        status: "available",
        owner: owner3._id,
      },
      {
        brand: "VinFast",
        model: "VF 8",
        year: 2024,
        licensePlate: "51F-002.34",
        seats: 5,
        transmission: "automatic",
        fuelType: "electric",
        pricePerDay: 1500000,
        description:
          "VinFast VF 8 - SUV điện hạng D, phạm vi 420km, công suất 402 mã lực. Nội thất cao cấp, công nghệ ADAS.",
        images: ["/images/cars/vinfast-vf8.jpg"],
        location: "TP. Hồ Chí Minh",
        status: "available",
        owner: owner3._id,
      },
      {
        brand: "VinFast",
        model: "VF 9",
        year: 2024,
        licensePlate: "51F-003.45",
        seats: 7,
        transmission: "automatic",
        fuelType: "electric",
        pricePerDay: 2200000,
        description:
          "VinFast VF 9 - SUV điện hạng E 7 chỗ, phạm vi 626km, công nghệ tự lái cấp 2. Đẳng cấp doanh nhân.",
        images: ["/images/cars/vinfast-vf9.jpg"],
        location: "TP. Hồ Chí Minh",
        status: "available",
        owner: owner3._id,
      },
      {
        brand: "VinFast",
        model: "VF 5 Plus",
        year: 2024,
        licensePlate: "30F-111.22",
        seats: 5,
        transmission: "automatic",
        fuelType: "electric",
        pricePerDay: 650000,
        description:
          "VinFast VF 5 Plus - SUV điện cỡ A, phạm vi 200km, giá tốt nhất phân khúc. Lý tưởng cho sinh viên và người trẻ.",
        images: ["/images/cars/vinfast-vf5.jpg"],
        location: "Hà Nội",
        status: "available",
        owner: owner3._id,
      },
      {
        brand: "VinFast",
        model: "VF 7",
        year: 2024,
        licensePlate: "30F-222.33",
        seats: 5,
        transmission: "automatic",
        fuelType: "electric",
        pricePerDay: 1200000,
        description:
          "VinFast VF 7 - Crossover điện hạng C, phạm vi 375km, thiết kế thể thao. Trải nghiệm lái mượt mà.",
        images: ["/images/cars/vinfast-vf7.jpg"],
        location: "Hà Nội",
        status: "available",
        owner: owner3._id,
      },
      {
        brand: "VinFast",
        model: "VF 6",
        year: 2024,
        licensePlate: "43F-333.44",
        seats: 5,
        transmission: "automatic",
        fuelType: "electric",
        pricePerDay: 900000,
        description:
          "VinFast VF 6 - SUV điện cỡ B+, phạm vi 320km, màn hình 12.9 inch. Thiết kế trẻ trung, năng động.",
        images: ["/images/cars/vinfast-vf6.jpg"],
        location: "Đà Nẵng",
        status: "available",
        owner: owner3._id,
      },

      // === OTHER BRANDS ===
      {
        brand: "Toyota",
        model: "Camry 2.5Q",
        year: 2023,
        licensePlate: "51A-12345",
        seats: 5,
        transmission: "automatic",
        fuelType: "gasoline",
        pricePerDay: 1300000,
        description:
          "Toyota Camry 2.5Q - Sedan hạng D, động cơ 2.5L, nội thất da cao cấp. Vận hành êm ái, tiết kiệm nhiên liệu.",
        images: ["/images/cars/toyota-camry.jpg"],
        location: "TP. Hồ Chí Minh",
        status: "available",
        owner: owner1._id,
      },
      {
        brand: "Honda",
        model: "CR-V L",
        year: 2023,
        licensePlate: "51A-23456",
        seats: 7,
        transmission: "automatic",
        fuelType: "gasoline",
        pricePerDay: 1100000,
        description:
          "Honda CR-V L - SUV 7 chỗ, động cơ 1.5L Turbo, Honda Sensing. Rộng rãi, an toàn cho gia đình.",
        images: ["/images/cars/honda-crv.jpg"],
        location: "TP. Hồ Chí Minh",
        status: "available",
        owner: owner1._id,
      },
      {
        brand: "Mercedes-Benz",
        model: "C200 AMG",
        year: 2023,
        licensePlate: "51A-34567",
        seats: 5,
        transmission: "automatic",
        fuelType: "gasoline",
        pricePerDay: 2500000,
        description:
          "Mercedes C200 AMG - Sedan hạng sang, gói ngoại thất AMG, nội thất da Artico. Đẳng cấp doanh nhân.",
        images: ["/images/cars/mercedes-c200.jpg"],
        location: "Hà Nội",
        status: "available",
        owner: owner2._id,
      },
      {
        brand: "BMW",
        model: "320i Sport Line",
        year: 2023,
        licensePlate: "30A-45678",
        seats: 5,
        transmission: "automatic",
        fuelType: "gasoline",
        pricePerDay: 2300000,
        description:
          "BMW 320i Sport Line - Sedan thể thao, động cơ 2.0L Turbo 184 mã lực. Cảm giác lái đỉnh cao.",
        images: ["/images/cars/bmw-320i.jpg"],
        location: "Hà Nội",
        status: "available",
        owner: owner2._id,
      },
      {
        brand: "Hyundai",
        model: "Tucson 2.0 Đặc biệt",
        year: 2024,
        licensePlate: "51A-56789",
        seats: 5,
        transmission: "automatic",
        fuelType: "gasoline",
        pricePerDay: 950000,
        description:
          "Hyundai Tucson 2.0 - SUV cỡ C, thiết kế mới, công nghệ Hyundai SmartSense. Tiện nghi, hiện đại.",
        images: ["/images/cars/hyundai-tucson.jpg"],
        location: "TP. Hồ Chí Minh",
        status: "available",
        owner: owner1._id,
      },
      {
        brand: "Kia",
        model: "Sorento Signature",
        year: 2024,
        licensePlate: "43A-67890",
        seats: 7,
        transmission: "automatic",
        fuelType: "diesel",
        pricePerDay: 1200000,
        description:
          "Kia Sorento Signature - SUV 7 chỗ, động cơ diesel 2.2L, full option. Phù hợp gia đình lớn.",
        images: ["/images/cars/kia-sorento.jpg"],
        location: "Đà Nẵng",
        status: "available",
        owner: owner2._id,
      },
      {
        brand: "Ford",
        model: "Everest Titanium+",
        year: 2023,
        licensePlate: "51A-78901",
        seats: 7,
        transmission: "automatic",
        fuelType: "diesel",
        pricePerDay: 1400000,
        description:
          "Ford Everest Titanium+ - SUV 7 chỗ cao cấp, động cơ bi-turbo 2.0L, dẫn động 4WD. Mạnh mẽ off-road.",
        images: ["/images/cars/ford-everest.jpg"],
        location: "TP. Hồ Chí Minh",
        status: "available",
        owner: owner1._id,
      },
      {
        brand: "Mazda",
        model: "CX-5 2.5 Signature",
        year: 2024,
        licensePlate: "30A-89012",
        seats: 5,
        transmission: "automatic",
        fuelType: "gasoline",
        pricePerDay: 1050000,
        description:
          "Mazda CX-5 Signature - Crossover cỡ C, nội thất Nappa, âm thanh Bose 10 loa. Thiết kế Kodo tinh tế.",
        images: ["/images/cars/mazda-cx5.jpg"],
        location: "Hà Nội",
        status: "available",
        owner: owner2._id,
      },
      {
        brand: "Toyota",
        model: "Fortuner Legender",
        year: 2024,
        licensePlate: "51A-90123",
        seats: 7,
        transmission: "automatic",
        fuelType: "diesel",
        pricePerDay: 1350000,
        description:
          "Toyota Fortuner Legender - SUV 7 chỗ, thiết kế thể thao, Toyota Safety Sense. Tin cậy, bền bỉ.",
        images: ["/images/cars/toyota-fortuner.jpg"],
        location: "TP. Hồ Chí Minh",
        status: "available",
        owner: owner1._id,
      },
    ]);
    console.log(`🚗 Created ${cars.length} cars (6 VinFast + 9 others)`);

    // Create sample bookings
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const vf8 = cars.find((c) => c.model === "VF 8");
    const camry = cars.find((c) => c.model === "Camry 2.5Q");

    const bookings = await Booking.insertMany([
      {
        customer: customer1._id,
        car: vf8._id,
        startDate: tomorrow,
        endDate: nextWeek,
        pricePerDay: vf8.pricePerDay,
        rentalDays: 6,
        subtotal: vf8.pricePerDay * 6,
        basePrice: vf8.pricePerDay * 6,
        serviceFee: Math.round(vf8.pricePerDay * 6 * 0.1),
        totalPrice: Math.round(vf8.pricePerDay * 6 * 1.1),
        depositAmount: Math.round(vf8.pricePerDay * 6 * 1.1 * 0.3),
        status: "pending",
        notes: "Muốn trải nghiệm xe điện VinFast",
      },
      {
        customer: customer2._id,
        car: camry._id,
        startDate: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000),
        endDate: new Date(today.getTime() + 13 * 24 * 60 * 60 * 1000),
        pricePerDay: camry.pricePerDay,
        rentalDays: 3,
        subtotal: camry.pricePerDay * 3,
        basePrice: camry.pricePerDay * 3,
        serviceFee: Math.round(camry.pricePerDay * 3 * 0.1),
        totalPrice: Math.round(camry.pricePerDay * 3 * 1.1),
        depositAmount: Math.round(camry.pricePerDay * 3 * 1.1 * 0.3),
        status: "confirmed",
        notes: "Đi công tác",
      },
    ]);
    console.log(`📅 Created ${bookings.length} sample bookings`);

    console.log("\n" + "=".repeat(50));
    console.log("✅ SEED COMPLETED SUCCESSFULLY!");
    console.log("=".repeat(50));
    console.log("\n📝 Test accounts:");
    console.log("┌─────────────────────────────────────────────────┐");
    console.log("│ Role     │ Email                  │ Password   │");
    console.log("├─────────────────────────────────────────────────┤");
    console.log("│ Admin    │ admin@autorent.vn      │ admin123   │");
    console.log("│ Owner    │ owner1@autorent.vn     │ owner123   │");
    console.log("│ Owner    │ owner2@autorent.vn     │ owner123   │");
    console.log("│ Owner    │ vinfast@autorent.vn    │ owner123   │");
    console.log("│ Customer │ customer1@autorent.vn  │ cust123    │");
    console.log("│ Customer │ customer2@autorent.vn  │ cust123    │");
    console.log("└─────────────────────────────────────────────────┘");
    console.log("\n🚗 Cars created:");
    console.log(
      "   - 6 VinFast electric vehicles (VF 5, VF 6, VF 7, VF 8, VF 9, VF e34)",
    );
    console.log(
      "   - 9 other brands (Toyota, Honda, Mercedes, BMW, Hyundai, Kia, Ford, Mazda)",
    );
    console.log("\n🌐 Open: http://localhost:3000");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed error:", error);
    process.exit(1);
  }
}

seed();
