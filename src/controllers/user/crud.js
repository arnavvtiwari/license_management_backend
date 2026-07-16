const { user: User } = require("../../database/models");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const {Op} = require('sequelize')

const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({
      where: {
        email,
      },
    });
    if(!password || password==="" || password===null){
      return res
        .status(404)
        .json({ success: false, message: "Please enter a password" });
    }
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User does not exist" });
    if(user.role==="CUSTOMER") return res.status(403).json({success:false, message:"Forbidden"})
    if (!bcrypt.compare(password,user.password))
      return res
        .status(400)
        .json({ success: false, message: "Invalid credentials" });
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN,
      }
    );
    return res.status(200).json({
      success: true,
      token: token,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const addCustomer = async (req, res) => {
  try {
    const {email, name, phone} = req.body;
    const existing = await User.findOne({
      where:{
        email:email
      }
    });
    if(existing){
      return res.status(400).json({
        success:false,
        message:"User with this email already exists"
      })
    }
    await User.create({
      email, name, phone, role:"CUSTOMER"
    })
    return res.status(201).json({
      success:true,
      message:"Created"
    })
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success:false,
      message:error.message
    })
  }
}
const getCustomers = async (req, res) => {
  try {
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);
    const order = req.query.order?.toUpperCase() || "DESC";
    const status = req.query.status?.toUpperCase();
    const offset = (page - 1) * size;


    const { count, rows } = await User.findAndCountAll({
      limit: size,
      offset,
      order: [["createdAt", order]],
    });
    return res.status(200).json({
      success: true,
      data: {
        customers: rows,
        pagination: {
          page: page,
          size: size,
          total: count,
          total_pages: Math.ceil(count / size),
          order,
        },
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getNewCustomers = async(req, res) => {
  try {
    const today = new Date();

    const fiveDaysAgo = new Date(today);
    fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);

    const todayTimestamp = today.getTime();
    const fiveDaysAgoTimestamp = fiveDaysAgo.getTime();

    const customers = await User.count({
      where: {
        createdAt: {
          [Op.gte]: fiveDaysAgoTimestamp,
          [Op.lte]: todayTimestamp,
        },
      },
    });
    return res.status(200).json({
      success:true,
      data:customers
    })
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success:false,
      message:error.message
    })
  }
}

module.exports = {
  login,
  getCustomers,
  getNewCustomers,
  addCustomer
};
