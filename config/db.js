import mongoose from 'mongoose';

const ConnectDb = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017';
    await mongoose.connect(`${mongoUri}/Ecommerce`);
    
    mongoose.connection.on('connected', () => {
      console.log('✅ Database connected successfully');
    });
    
    mongoose.connection.on('error', (err) => {
      console.error('❌ Database connection error:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('🔌 Database disconnected');
    });
    
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    console.log("💡 Make sure MongoDB is running or set MONGO_URI environment variable");
    console.log("🚀 Server will start without database connection for testing");
    
    // Don't exit the process, just log the error
    // process.exit(1);
  }
}

export default ConnectDb;
