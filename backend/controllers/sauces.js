// Formation OpenClassrooms - Développeur Web - Projet 6 - Thierry Laval

// On prend toute la logique métier pour la déporter dans le fichier sauce.js de controllers
// On ne garde que la logique de routing dans le fichier sauce.js du router. On importe aussi le model Sauce
// On a ajouté le controller sauce avec une constante sauceCtrl dans le fichier sauce.js du router

// Récupération du modèle créé grâce à la fonction schéma de mongoose

// Récupération du modèle 'sauce'
const Sauce = require('../models/sauce');
// Récupération du module 'file system' de Node permettant de gérer ici les téléchargements et modifications d'images
const fs = require('fs');

// Permet de créer une nouvelle sauce

exports.createSauce = (req, res, next) => {
  // On stocke les données envoyées par le front-end sous forme de form-data dans une variable en les transformant en objet js
  const sauceObject = JSON.parse(req.body.sauce);
  // On supprime l'id généré automatiquement et envoyé par le front-end. L'id de la sauce est créé par la base MongoDB lors de la création dans la base
  delete sauceObject._id;
  // Création d'une instance du modèle Sauce
  const sauce = new Sauce({
    ...sauceObject,
    userId: req.userId,
    // On modifie l'URL de l'image, on veut l'URL complète, quelque chose dynamique avec les segments de l'URL
    imageUrl: `${req.protocol}://${req.get('host')}/images/${req.file.filename}`,
    likes: 0,
    dislikes: 0,
    usersLiked: [],
    usersDisliked: []
  });
  // Sauvegarde de la sauce dans la base de données
  sauce.save()
    // On envoi une réponse au frontend avec un statut 201 sinon on a une expiration de la requête
    .then(() => res.status(201).json({
      message: 'Sauce enregistrée !'
    }))
    // On ajoute un code erreur en cas de problème
    .catch(error => {
      console.error('Failed to save sauce:', error);
      return res.status(400).json({
        error
      });
    });
  //.catch(error => {
  //res.writeHead( 400, '{"message":"Format des champs du formulaire sauce ne validant pas le middleware sauceValidation"}', {'content-type' : 'application/json'});
  //res.end('Format des champs du formulaire invalide');
  //})
};

// Permet de modifier une sauce

exports.modifySauce = async (req, res, next) => {
  try {
    const sauce = await Sauce.findOne({
      _id: req.params.id
    });
    if (!sauce) {
      return res.status(404).json({
        error: 'Sauce non trouvée !'
      });
    }
    if (sauce.userId !== req.userId) {
      return res.status(403).json({
        error: 'Accès interdit.'
      });
    }

    const sauceObject = req.file ? JSON.parse(req.body.sauce) : {
      ...req.body
    };
    delete sauceObject._id;
    delete sauceObject.userId;
    if (req.file) {
      sauceObject.imageUrl = `${req.protocol}://${req.get('host')}/images/${req.file.filename}`;
    }

    const result = await Sauce.updateOne({
      _id: req.params.id,
      userId: req.userId
    }, {
      $set: sauceObject
    });
    if (!result.matchedCount) {
      return res.status(403).json({
        error: 'Accès interdit.'
      });
    }

    if (req.file) {
      const filename = sauce.imageUrl.split('/images/')[1];
      return fs.unlink(`images/${filename}`, error => {
        if (error && error.code !== 'ENOENT') {
          return next(error);
        }
        return res.status(200).json({
          message: 'Sauce modifiée !'
        });
      });
    }

    return res.status(200).json({
      message: 'Sauce modifiée !'
    });
  } catch (error) {
    return res.status(400).json({
      error
    });
  }
}

// Permet de supprimer la sauce

exports.deleteSauce = async (req, res, next) => {
  try {
    const sauce = await Sauce.findOne({
      _id: req.params.id
    });
    if (!sauce) {
      return res.status(404).json({
        error: 'Sauce non trouvée !'
      });
    }
    if (sauce.userId !== req.userId) {
      return res.status(403).json({
        error: 'Accès interdit.'
      });
    }

    const result = await Sauce.deleteOne({
      _id: req.params.id,
      userId: req.userId
    });
    if (!result.deletedCount) {
      return res.status(403).json({
        error: 'Accès interdit.'
      });
    }

    const filename = sauce.imageUrl.split('/images/')[1];
    return fs.unlink(`images/${filename}`, error => {
      if (error && error.code !== 'ENOENT') {
        return next(error);
      }
      return res.status(200).json({
        message: 'Sauce supprimée !'
      });
    });
  } catch (error) {
    return res.status(500).json({
      error
    });
  }
};

// Permet de récupérer une seule sauce, identifiée par son id depuis la base MongoDB

exports.getOneSauce = (req, res, next) => {
  // On utilise la méthode findOne et on lui passe l'objet de comparaison, on veut que l'id de la sauce soit le même que le paramètre de requête
  Sauce.findOne({
      _id: req.params.id
    })
    // Si ok on retourne une réponse et l'objet
    .then(sauce => res.status(200).json(sauce))
    // Si erreur on génère une erreur 404 pour dire qu'on ne trouve pas l'objet
    .catch(error => res.status(404).json({
      error
    }));
};

// Permet de récuperer toutes les sauces de la base MongoDB

exports.getAllSauce = (req, res, next) => {
  // On utilise la méthode find pour obtenir la liste complète des sauces trouvées dans la base, l'array de toutes les sauves de la base de données
  Sauce.find()
    // Si OK on retourne un tableau de toutes les données
    .then(sauces => res.status(200).json(sauces))
    // Si erreur on retourne un message d'erreur
    .catch(error => res.status(400).json({
      error
    }));
};

// Permet de "liker"ou "dislaker" une sauce

exports.likeDislike = (req, res, next) => {
  // Pour la route READ = Ajout/suppression d'un like / dislike à une sauce
  // Like présent dans le body
  let like = req.body.like
  // On prend le userID
  let userId = req.body.userId
  // On prend l'id de la sauce
  let sauceId = req.params.id

  if (like === 1) { // Si il s'agit d'un like
    Sauce.updateOne({
        _id: sauceId
      }, {
        // On push l'utilisateur et on incrémente le compteur de 1
        $push: {
          usersLiked: userId
        },
        $inc: {
          likes: +1
        }, // On incrémente de 1
      })
      .then(() => res.status(200).json({
        message: 'j\'aime ajouté !'
      }))
      .catch((error) => res.status(400).json({
        error
      }))
  }
  if (like === -1) {
    Sauce.updateOne( // S'il s'agit d'un dislike
        {
          _id: sauceId
        }, {
          $push: {
            usersDisliked: userId
          },
          $inc: {
            dislikes: +1
          }, // On incrémente de 1
        }
      )
      .then(() => {
        res.status(200).json({
          message: 'Dislike ajouté !'
        })
      })
      .catch((error) => res.status(400).json({
        error
      }))
  }
  if (like === 0) { // Si il s'agit d'annuler un like ou un dislike
    Sauce.findOne({
        _id: sauceId
      })
      .then((sauce) => {
        if (sauce.usersLiked.includes(userId)) { // Si il s'agit d'annuler un like
          Sauce.updateOne({
              _id: sauceId
            }, {
              $pull: {
                usersLiked: userId
              },
              $inc: {
                likes: -1
              }, // On incrémente de -1
            })
            .then(() => res.status(200).json({
              message: 'Like retiré !'
            }))
            .catch((error) => res.status(400).json({
              error
            }))
        }
        if (sauce.usersDisliked.includes(userId)) { // Si il s'agit d'annuler un dislike
          Sauce.updateOne({
              _id: sauceId
            }, {
              $pull: {
                usersDisliked: userId
              },
              $inc: {
                dislikes: -1
              }, // On incrémente de -1
            })
            .then(() => res.status(200).json({
              message: 'Dislike retiré !'
            }))
            .catch((error) => res.status(400).json({
              error
            }))
        }
      })
      .catch((error) => res.status(404).json({
        error
      }))
  }
}
