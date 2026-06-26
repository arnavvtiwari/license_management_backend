const { LicenseActivation, license } = require("../../database/models");
const crypto = require("crypto");

const registerActivation = async (req, res) => {
  try {
    const { key, device_name, installation_id } = req.body;
    const hashed_key = crypto.createHash("sha256").update(key).digest("hex");
    const existing_license = await license.findOne({
      where:{
        license_key: hashed_key
    }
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
    console.log(
      existing_license.id,
      key,
      hashed_key
    );
    if (existing_license.max_device <= active_devices.length) {
      return res.status(400).json({
        success: false,
        messager: "Device Limit is reached for this License",
      });
    }
    await LicenseActivation.create({
      installation_id,
      device_name,
      license_id: existing_license.id,
      activated_at: new Date().toISOString(),
    });
    return res.json({
      success: true,
      message: "License activated",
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

module.exports = {
  registerActivation,
  getAllActivations,
};
