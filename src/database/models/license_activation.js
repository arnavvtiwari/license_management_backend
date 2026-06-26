'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class LicenseActivation extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      LicenseActivation.belongsTo(models.license, {
        foreignKey: "license_id",
        as: "license"
      })
    }
  }
  LicenseActivation.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      license_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "license",
          key: "id",
        },
      },
      installation_id: DataTypes.STRING,
      device_name: DataTypes.STRING,
      activated_at: DataTypes.DATE,
      status: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "LicenseActivation",
      tableName: "licenseActivation",
    }
  );
  return LicenseActivation;
};