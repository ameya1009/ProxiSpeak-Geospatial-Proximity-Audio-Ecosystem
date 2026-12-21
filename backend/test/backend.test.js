const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");

const {
  saveLocation,
  getLocation,
  getAllLocations,
  removeLocation,
  clearLocations,
} = require("../models/userLocations");
const {
  updateLocation,
  getLocations,
  getUserLocation,
} = require("../controllers/userController");
const {
  register,
  login,
  listWorkers,
  logout,
} = require("../controllers/authController");

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe("ProxiSpeak Backend Models & Controllers", () => {
  beforeEach(() => {
    clearLocations();
  });

  describe("userLocations model", () => {
    it("saves, filters by roomId, and removes user locations", () => {
      const saved = saveLocation("u-1", 120, 240, "room-alpha", {
        name: "Alice",
        department: "Engineering",
      });
      assert.equal(saved.userId, "u-1");
      assert.equal(saved.x, 120);
      assert.equal(saved.y, 240);
      assert.equal(saved.roomId, "room-alpha");

      saveLocation("u-2", 50, 80, "room-beta");
      assert.equal(getLocation("u-1").name, "Alice");
      assert.equal(getAllLocations("room-alpha").length, 1);
      assert.equal(getAllLocations().length, 2);

      assert.equal(removeLocation("u-1"), true);
      assert.equal(getLocation("u-1"), null);
      assert.equal(getAllLocations().length, 1);
    });
  });

  describe("userController", () => {
    it("rejects location updates missing userId or coordinates with 400", () => {
      const res = createMockRes();
      updateLocation({ body: { userId: "u-1" } }, res);
      assert.equal(res.statusCode, 400);
      assert.equal(res.body.success, false);
    });

    it("updates and retrieves location using Cartesian or geo coordinates, and returns 404 when missing", () => {
      const postRes = createMockRes();
      updateLocation(
        { body: { userId: "EMP-001", longitude: 310, latitude: 420, roomId: "floor-2" } },
        postRes
      );
      assert.equal(postRes.statusCode, 200);
      assert.equal(postRes.body.success, true);
      assert.equal(postRes.body.data.x, 310);
      assert.equal(postRes.body.data.y, 420);
      assert.equal(postRes.body.data.name, "Ameya Sharma");

      const listRes = createMockRes();
      getLocations({ query: { roomId: "floor-2" } }, listRes);
      assert.equal(listRes.statusCode, 200);
      assert.equal(listRes.body.count, 1);

      const missingRes = createMockRes();
      getUserLocation({ params: { userId: "unknown-user" } }, missingRes);
      assert.equal(missingRes.statusCode, 404);
      assert.equal(missingRes.body.success, false);
    });
  });

  describe("authController", () => {
    it("validates register input and creates a worker profile", () => {
      const badRes = createMockRes();
      register({ body: { name: "   " } }, badRes);
      assert.equal(badRes.statusCode, 400);
      assert.equal(badRes.body.success, false);

      const okRes = createMockRes();
      register({ body: { workerId: "EMP-901", name: "Riya Sen", department: "Audio DSP" } }, okRes);
      assert.equal(okRes.statusCode, 201);
      assert.equal(okRes.body.success, true);
      assert.equal(okRes.body.worker.workerId, "EMP-901");
      assert.equal(okRes.body.worker.name, "Riya Sen");
    });

    it("logs in an existing worker, lists workers, and evicts active location on logout", () => {
      const badLogin = createMockRes();
      login({ body: {} }, badLogin);
      assert.equal(badLogin.statusCode, 400);

      const loginRes = createMockRes();
      login({ body: { workerId: "EMP-001" } }, loginRes);
      assert.equal(loginRes.statusCode, 200);
      assert.equal(loginRes.body.worker.name, "Ameya Sharma");

      saveLocation("EMP-001", 100, 100);
      assert.equal(getLocation("EMP-001").x, 100);

      const listRes = createMockRes();
      listWorkers({}, listRes);
      assert.equal(listRes.statusCode, 200);
      assert.ok(listRes.body.count >= 4);

      const logoutRes = createMockRes();
      logout({ body: { userId: "EMP-001" } }, logoutRes);
      assert.equal(logoutRes.statusCode, 200);
      assert.equal(getLocation("EMP-001"), null);
    });
  });
});
