const express=require('express');
const app=express();
const cors = require('cors');

app.use(cors({
  origin: 'http://localhost:3000', // your React app URL
  credentials: true
}));


require("dotenv").config(); // Load .env variables
const port=process.env.PORT
const loginSignupRouter=require('./routes/userRoutes');    
const hotelRoutes=require('./routes/hotelRoutes');

const path=require('path');
const database=require('./config/db');
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({extended:true}));
app.use(express.json());

//user routes
app.use('/',loginSignupRouter);
// Hotel API routes
app.use("/api/hotels", hotelRoutes);
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/payments/', require('./routes/paymentRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));

app.listen(port,()=>{
    console.log(`Server is running on port ${port}`);
});



database();