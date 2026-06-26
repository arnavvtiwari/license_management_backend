"use strict";

const bcrypt = require("bcrypt");

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert("users", [
      {
        id: 1,
        name: "Admin",
        email: process.env.INITIAL_ADMIN_EMAIL,
        password: await bcrypt.hash(process.env.INITIAL_ADMIN_PASSWORD, 10),
        role: "admin",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("users", null, {});
  },
};
