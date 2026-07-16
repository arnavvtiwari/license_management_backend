'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class License extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      License.hasMany(models.LicenseActivation, {
        foreignKey: "license_id",
        as: "activations",
      }),
        License.belongsTo(models.user, {
          foreignKey: "user",
          targetKey: "id",
          as: "owner",
        });
    }
  }
  License.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      license_key: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
      },
      user: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
      },
      max_device: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      expire_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      key: {
        type: DataTypes.STRING,
        unique: true,
      },
    },
    {
      sequelize,
      modelName: "license",
      tableName: "license",
    }
  );
  return License;
};