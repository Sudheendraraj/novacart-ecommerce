module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status =
    err.status === 400 ||
    ["CastError", "ValidationError", "SyntaxError"].includes(err.name)
      ? 400
      : err.code === 11000
        ? 409
        : 500;
  res
    .status(status)
    .json({
      message:
        status === 500
          ? "Internal server error"
          : status === 409
            ? "Record already exists"
            : err.status === 400
              ? err.message
              : "Invalid request",
    });
};
