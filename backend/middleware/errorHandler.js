// Centralized error handler -- keeps error responses consistent and never
// leaks stack traces to the client.
function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({
    error: err.publicMessage || "Something went wrong on the server. Please try again."
  });
}

function notFound(req, res) {
  res.status(404).json({ error: "Route not found." });
}

module.exports = { errorHandler, notFound };
