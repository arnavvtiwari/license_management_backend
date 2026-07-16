const { license, user:User } = require("../../database/models");
const generator = require("../../utils/generator");
const crypto = require("crypto");

// Create new license
const createLicense = async (req, res) => {
  try {
    console.log(req.body);
    const { max_device, expire_at, user } = req.body;
    const key = generator.keyGenerator();
    const hashed_key = crypto.createHash("sha256").update(key).digest("hex");
    const created_license = await license.create({
      license_key: hashed_key,
      expire_at,
      max_device,
      user,
      status: "ACTIVE",
      key: key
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
const updateLicense = async (req, res) => {
  try {
    const { expire_at, max_device, user, status } = req.body;
    const { id } = req.params;
    const existingLicense = await license.findByPk(id);
    if (!existingLicense) {
      return res.status(404).json({
        success: false,
        message: "License not found",
      });
    }
    if (status) status.toUpperCase();
    await existingLicense.update({
      expire_at,
      max_device,
      user,
      status,
    });
    return res.status(200).json({
      success: true,
      message: "License updated",
      data: existingLicense,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// get license details
const getLicense = async (req, res) => {
  try {
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);
    const order = req.query.order?.toUpperCase();
    const status = req.query.status?.toUpperCase();
    const offset = (page - 1) * size;
    const where = {};

    if (status) {
      where.status = status;
    }
    const { count, rows } = await license.findAndCountAll({
      where,
      limit: size,
      offset,
      order: [["createdAt", order]],
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "name", "email", "phone"],
        },
      ],
    });
    return res.status(200).json({
      success: true,
      data: {
        license: rows,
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

const getLicenseById = async (req, res) => {
  try {
    const { id } = req.params;
    const existingLicense = await license.findByPk(id);
    if (!existingLicense) {
      return res.status(404).json({
        success: false,
        message: "License not found",
      });
    }
    return res.status(200).json({
      success: true,
      data: existingLicense,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};
const getLicenseByUser = async (req, res) => {
  try {
    const userId = parseInt(req.query.user);
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);
    const order = req.query.order;
    const { rows, count } = await license.findAndCountAll({
      where: {
        user: userId,
      },
      limit: size,
      offset,
      order: [["createdAt", order]],
    });
    if (rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "No License Found" });
    }
    return res
      .status(200)
      .json({ success: true, total: count, page, size, data: rows });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createLicense,
  updateLicense,
  getLicense,
  getLicenseById,
  getLicenseByUser,
};
