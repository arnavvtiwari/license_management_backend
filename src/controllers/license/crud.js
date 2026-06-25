const { get } = require("http");
const {license} = require("../../database/models");
const generator = require("../../utils/generator");
const crypto = require("crypto");

// Create new license
const createLicense = async (req, res) => {
  try {
    console.log(req.body)
    const { max_device, expire_at } = req.body;
    const key = generator.keyGenerator();
    const hashed_key = crypto.createHash("sha256").update(key).digest("hex");
    const created_license = await license.create({
      license_key: hashed_key,
      expire_at,
      max_device,
    });
    return res.status(201).json({
      success: true,
      data: {
        id: created_license.id,
        license_key: key,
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

// update license
const updateLicense=async(req, res)=>{
  try {
    const {expire_at, max_device} = req.body;
    const {id} = req.params;
    const existingLicense = await license.findByPk(id)
    if (!existingLicense) {
      return res.status(404).json({
        success: false,
        message: "License not found",
      });
    }
    await existingLicense.update({
      expire_at,
      max_device,
    });
    return res.status(200).json({
      success: true,
      message: "License updated",
      data: existingLicense,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success:false,
      message:error.message
    })
  }
}

// get license details
const getLicense = async (req, res) => {
  try {
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);
    const order = req.query.order;
    const offset = (page-1)*size;
    const { count, rows } = await license.findAndCountAll({
      limit:size,
      offset,
      order:[["createdAt", order]]
    })
    console.log(rows)
    return res.status(200).json({
      success:true,
      data:{
        license:rows,
        pagination:{
          page:page,
          size:size,
          total:count,
          total_pages:Math.ceil(count/size),
          order
        }
      }
    })
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const getLicenseById=async(req, res)=>{
  try {
    const {id}=req.params;
    const existingLicense = await license.findByPk(id);
    if(!existingLicense){
      return res.status(404).json({
        status:false,
        message:"License not found"
      })
    }
    return res.status(200).json({
      success:true,
      data:existingLicense
    })
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status:false,
      message:error.message
    })
  }
}
module.exports={
    createLicense,
    updateLicense,
    getLicense,
    getLicenseById
}