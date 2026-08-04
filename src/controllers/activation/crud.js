const { LicenseActivation, license } = require("../../database/models");
const crypto = require("crypto");
const {Op} = require('sequelize')

const registerActivation = async (req, res) => {
  try {
    const { key, device_name, installation_id } = req.body;
    const hashed_key = crypto.createHash("sha256").update(key).digest("hex");
    const existing_license = await license.findOne({
      where: {
        license_key: hashed_key,
      },
    });
    if (!existing_license) {
      return res.status(400).json({
        success: false,
        messager: "No License Found!",
      });
    }
    const existingActivation = await LicenseActivation.findOne({
      where: {
        license_id: existing_license.id,

        installation_id,
      },
    });

    if (existingActivation) {
      return res.status(400).json({
        success: false,
        message: "Already activated",
      });
    }
    if (existing_license.status !== "ACTIVE") {
      return res.status(400).json({
        success: false,
        messager: `This License is ${existing_license.status}`,
      });
    }
    const active_devices = await LicenseActivation.findAll({
      where: {
        license_id: existing_license.id,
      },
    });

    if (existing_license.max_device <= active_devices.length) {
      return res.status(400).json({
        success: false,
        message: "Device Limit is reached for this License",
      });
    }
    await LicenseActivation.create({
      installation_id,
      device_name,
      license_id: existing_license.id,
      activated_at: new Date().toISOString(),
      status: "ACTIVE",
    });
    return res.json({
      success: true,
      message: "License activated",
      expiry : existing_license.expire_at
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      messager: error.message,
    });
  }
};

const getAllActivations = async (req, res) => {
  try {
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);
    const order = req.query.order?.toUpperCase();
    const offset = (page - 1) * size;
    const { count, rows } = await LicenseActivation.findAndCountAll({
      limit: size,
      offset,
      order: [["createdAt", order]],
    });
    return res.status(200).json({
      data: rows,
      pagination: {
        page,
        size,
        total: count,
        total_pages: Math.ceil(count / size),
        order,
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

const validateActivation = async (req, res) => {
  const { installation_id, expire_at } = req.body;
  try {
    const activation = await LicenseActivation.findOne({
      where: {
        installation_id,
      },
      include: [
        {
          model: license,
          as: "license",
        },
      ],
    });
    if (!activation)
      return res
        .status(404)
        .json({ success: false, message: "No activation record found" });
    if (
      activation.status !== "ACTIVE" ||
      activation.license.status !== "ACTIVE"
    )
      return res
        .status(403)
        .json({ success: false, message: "License is Inactive" });
    if (activation.license.expire_at.getTime() < Date.now())
      return res
        .status(403)
        .json({ success: false, message: "License has Expired" });

    return res.status(200).json({
      success: true,
      message: `The license is active`,
      expiry: activation.license.expire_at,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const getLatestActivation = async (req, res) => {
  try {
    const today = new Date();

    const fiveDaysAgo = new Date(today);
    fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);

    const todayTimestamp = today.getTime();
    const fiveDaysAgoTimestamp = fiveDaysAgo.getTime();

    const activations = await LicenseActivation.count({
      where: {
        activated_at: {
          [Op.gte]: fiveDaysAgoTimestamp,
          [Op.lte]: todayTimestamp,
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: {
        activations,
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
module.exports = {
  registerActivation,
  getAllActivations,
  validateActivation,
  getLatestActivation
};
