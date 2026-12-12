// Formation OpenClassrooms - Développeur Web - Projet 6 - Thierry Laval

// Middleware qui protégera les routes sélectionnées et vérifier que l'utilisateur est authentifié avant d'autoriser l'envoi de ses requêtes.

// On récupère le package jsonwebtoken
const jwt = require('jsonwebtoken');

// On vérifie le TOKEN de l'utilisateur, s'il correspond à l'id de l'utilisateur dans la requête, il sera autorisé à changer les données correspondantes.

// Ce middleware sera appliqué à toutes les routes afin de les sécuriser
module.exports = (req, res, next) => {
  const authorization = req.headers.authorization;
  const tokenMatch = typeof authorization === 'string' && authorization.match(/^Bearer\s+(.+)$/i);

  if (!tokenMatch || !process.env.JWT_SECRET) {
    return res.status(401).json({
      error: 'Requête non authentifiée !'
    });
  }

  let decodedToken;
  try {
    decodedToken = jwt.verify(tokenMatch[1], process.env.JWT_SECRET, {
      algorithms: ['HS256']
    });
  } catch (error) {
    return res.status(401).json({
      error: 'Requête non authentifiée !'
    });
  }

  const userId = decodedToken.userId;
  if (typeof userId !== 'string' || (req.body?.userId && req.body.userId !== userId)) {
    return res.status(401).json({
      error: 'Requête non authentifiée !'
    });
  }

  req.userId = userId;
  return next();
}
