const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Erreur interne du serveur';

  if (err.name === 'ValidationError') {
    statusCode = 400;
  }

  if (err.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    message = 'Cet enregistrement existe déjà.';
  }

  if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.code === 'LIMIT_FILE_SIZE'
      ? 'Fichier trop volumineux (max 5 Mo).'
      : 'Erreur lors de l\'upload.';
  }

  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;
