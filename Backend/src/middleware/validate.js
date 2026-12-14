function validateBody(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body ?? {}, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        error: error.details.map((d) => d.message).join('; '),
        errors: error.details.map((d) => ({ field: d.path.join('.'), message: d.message })),
      });
    }
    req.body = value;
    next();
  };
}

module.exports = { validateBody };
