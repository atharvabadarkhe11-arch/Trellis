function getHealth(_req, res) {
  res.status(200).json({
    status: "success",
    message: "Backend is healthy and ready for the next feature.",
    timestamp: new Date().toISOString()
  });
}

module.exports = {
  getHealth
};

