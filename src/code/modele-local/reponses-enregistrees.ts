// FICHIER GÉNÉRÉ par `npm run test:modele-local` (scripts/test-modele-local.mjs) : ne pas modifier
// à la main. Réponses du vrai modèle aux prompts de ./activites.ts, affichées par <ModeleLocal>
// quand le modèle ne peut pas tourner (mode dégradé).
import type { ReponsesEnregistrees } from '@/components/interactive/modele-local/types';

export const REPONSES_ENREGISTREES: ReponsesEnregistrees | null = {
  "date": "2026-12-20",
  "modele": {
    "nom": "IBM Granite 4.0 350M",
    "fichier": "granite-4.0-350m-Q4_K_M.gguf",
    "sha256": "771c588a49607f274a2bba3185733607ebe6f74b996ab90e2d6bee0d98bcec52"
  },
  "conditions": "Chromium 159, 1 fil d'exécution, 4 cœurs Intel(R) Xeon(R) Processor @ 2.30GHz, 17,6 tokens par seconde en moyenne",
  "generer": {
    "Quelle est la capitale de l'Australie ? Réponds en une phrase.": {
      "temperature": 0.7,
      "maxTokens": 200,
      "graine": 42,
      "texte": "The capital of Australia is Canberra.",
      "tokens": 8,
      "tokParSeconde": 19.9,
      "arret": "fin"
    },
    "Qui a inventé le World Wide Web, et en quelle année ? Réponds en une phrase.": {
      "temperature": 0.7,
      "maxTokens": 200,
      "graine": 42,
      "texte": "The World Wide Web was invented by Tim Berners-Lee, an expert in information technology, in 1989.",
      "tokens": 25,
      "tokParSeconde": 17,
      "arret": "fin"
    },
    "Combien y a-t-il de lettres « r » dans le mot « framework » ?": {
      "temperature": 0.7,
      "maxTokens": 200,
      "graine": 42,
      "texte": "Au nombre de 3, ce sont les trois lettres présentes dans le mot \"framework\".",
      "tokens": 21,
      "tokParSeconde": 16.8,
      "arret": "fin"
    },
    "Quel attribut HTML empêche une vidéo de jouer du son au chargement de la page ? Réponds en une phrase.": {
      "temperature": 0.7,
      "maxTokens": 200,
      "graine": 42,
      "texte": "L'attribut 'src' dans le <video> element est l'attribut qui stocke le code HTML du fichier vidéo et est le point de départ d'essayer de jouer le son au chargement de la page.",
      "tokens": 49,
      "tokParSeconde": 17,
      "arret": "fin"
    },
    "Écris seulement le code HTML d'une image décorative, sans texte alternatif lu par les lecteurs d'écran.": {
      "temperature": 0.7,
      "maxTokens": 200,
      "graine": 42,
      "texte": "<figure>\n  <img src=\"url-to-your-image-here\" alt=\"Description de l'image\" width=\"200\" height=\"200\">\n</figure>",
      "tokens": 34,
      "tokParSeconde": 17,
      "arret": "fin"
    },
    "Écris seulement le code HTML d'une vidéo teaser.mp4 avec des sous-titres français sous-titres.vtt.": {
      "temperature": 0.7,
      "maxTokens": 200,
      "graine": 42,
      "texte": "Voici le code HTML d'une vidéo teaser.mp4 avec des sous-titres français sous-titres.vtt :\n\n<video id=\"teaser\" autoplay>\n    <source src=\"teaser.mp4\" type=\"video/mp4\">\n    <source src=\"teaser.mp4\" type=\"video.js\">\n    <div id=\"subtitles\" class=\"subtitles\">\n        <p>Introduction de la vidéo</p>\n        <p>Introduction de la scène</p>\n        <p>Introduction de la logique</p>\n        <p>Introduction des personnages</p>\n        <p>Introduction du personnage</p>\n        <p>Introduction du personnage</p>\n    </div>\n</video>\n\nNotez que vous devez inclure les types \"video/mp4\" et \"video.js\" dans votre code HTML. Vous pouvez également ajouter un attribut \"poster\" à l'élément <div> contenant les sous",
      "tokens": 200,
      "tokParSeconde": 17.7,
      "arret": "longueur"
    },
    "L'attribut alt est-il obligatoire sur une balise img ? Réponds par oui ou non, puis explique en une phrase.": {
      "temperature": 0.7,
      "maxTokens": 200,
      "graine": 42,
      "texte": "Oui, l'attribut alt est obligatoire sur une balise img. Cela permet aux utilisateurs de fournir un texte supplémentaire dans le cadre du lien, qui peut être utile pour expliquer le contenu de l'image.",
      "tokens": 52,
      "tokParSeconde": 20.8,
      "arret": "fin"
    },
    "Explique en trois phrases, en français, à un étudiant de première année, ce qu'est une hallucination d'un modèle de langage.": {
      "temperature": 0.7,
      "maxTokens": 200,
      "graine": 42,
      "texte": "Une hallucination est un phénomène psychologique où le langage est déconstruit ou transformé en quelque chose qui n'est pas physique. Il se produit souvent lorsque les gens sont sur le point de parler, mais ils se sentent débordés ou dépourus, ce qui peut se faire par une hallucination d'un modèle de langage.",
      "tokens": 77,
      "tokParSeconde": 16.3,
      "arret": "fin"
    },
    "Écris une fonction JavaScript `estPalindrome(mot)` qui renvoie true si le mot se lit pareil dans les deux sens (sans tenir compte de la casse). Donne seulement le code.": {
      "temperature": 0.7,
      "maxTokens": 200,
      "graine": 42,
      "texte": "function estPalindrome(mot) {\n    return mot.toLowerCase() == mot.split('').reverse().join('');\n}",
      "tokens": 22,
      "tokParSeconde": 16.8,
      "arret": "fin"
    },
    "Résume en une phrase : « Le serveur renvoie 429 quand le quota de requêtes est dépassé ; le client doit attendre avant de réessayer. »": {
      "temperature": 0.7,
      "maxTokens": 200,
      "graine": 42,
      "texte": "Un client peut rencontrer une erreur HTTP 429 lorsque le serveur a surpassé son quota de requêtes, demandant au serveur d'attendre avant de continuer à répondre.",
      "tokens": 40,
      "tokParSeconde": 16.3,
      "arret": "fin"
    }
  },
  "tokens": {
    "Les étudiants anticonstitutionnellement passionnés développent un site accessible.": [
      {
        "id": 24641,
        "piece": "Les"
      },
      {
        "id": 14240,
        "piece": " ét"
      },
      {
        "id": 21178,
        "piece": "udi"
      },
      {
        "id": 1821,
        "piece": "ants"
      },
      {
        "id": 3276,
        "piece": " ant"
      },
      {
        "id": 1965,
        "piece": "icon"
      },
      {
        "id": 10663,
        "piece": "stitution"
      },
      {
        "id": 8301,
        "piece": "nel"
      },
      {
        "id": 1001,
        "piece": "lement"
      },
      {
        "id": 11939,
        "piece": " passion"
      },
      {
        "id": 77,
        "piece": "n"
      },
      {
        "id": 5512,
        "piece": "és"
      },
      {
        "id": 52895,
        "piece": " dévelop"
      },
      {
        "id": 46225,
        "piece": "pent"
      },
      {
        "id": 653,
        "piece": " un"
      },
      {
        "id": 2816,
        "piece": " site"
      },
      {
        "id": 15987,
        "piece": " accessible"
      },
      {
        "id": 13,
        "piece": "."
      }
    ],
    "The students build an accessible website.": [
      {
        "id": 791,
        "piece": "The"
      },
      {
        "id": 4236,
        "piece": " students"
      },
      {
        "id": 1977,
        "piece": " build"
      },
      {
        "id": 459,
        "piece": " an"
      },
      {
        "id": 15987,
        "piece": " accessible"
      },
      {
        "id": 3997,
        "piece": " website"
      },
      {
        "id": 13,
        "piece": "."
      }
    ],
    "<button type=\"button\">Envoyer</button>": [
      {
        "id": 22753,
        "piece": "<button"
      },
      {
        "id": 955,
        "piece": " type"
      },
      {
        "id": 429,
        "piece": "=\""
      },
      {
        "id": 2208,
        "piece": "button"
      },
      {
        "id": 760,
        "piece": "\">"
      },
      {
        "id": 14696,
        "piece": "Env"
      },
      {
        "id": 42219,
        "piece": "oyer"
      },
      {
        "id": 524,
        "piece": "</"
      },
      {
        "id": 2208,
        "piece": "button"
      },
      {
        "id": 29,
        "piece": ">"
      }
    ],
    "Résume en une phrase : « Le serveur renvoie 429 quand le quota de requêtes est dépassé ; le client doit attendre avant de réessayer. »": [
      {
        "id": 85936,
        "piece": "Ré"
      },
      {
        "id": 32423,
        "piece": "sume"
      },
      {
        "id": 665,
        "piece": " en"
      },
      {
        "id": 6316,
        "piece": " une"
      },
      {
        "id": 17571,
        "piece": " phrase"
      },
      {
        "id": 551,
        "piece": " :"
      },
      {
        "id": 12769,
        "piece": " «"
      },
      {
        "id": 2009,
        "piece": " Le"
      },
      {
        "id": 8854,
        "piece": " serve"
      },
      {
        "id": 324,
        "piece": "ur"
      },
      {
        "id": 5790,
        "piece": " ren"
      },
      {
        "id": 88135,
        "piece": "voie"
      },
      {
        "id": 220,
        "piece": " "
      },
      {
        "id": 16371,
        "piece": "429"
      },
      {
        "id": 42676,
        "piece": " quand"
      },
      {
        "id": 514,
        "piece": " le"
      },
      {
        "id": 43142,
        "piece": " quota"
      },
      {
        "id": 409,
        "piece": " de"
      },
      {
        "id": 6016,
        "piece": " requ"
      },
      {
        "id": 90276,
        "piece": "êtes"
      },
      {
        "id": 1826,
        "piece": " est"
      },
      {
        "id": 7591,
        "piece": " dé"
      },
      {
        "id": 6519,
        "piece": "pass"
      },
      {
        "id": 978,
        "piece": "é"
      },
      {
        "id": 2652,
        "piece": " ;"
      },
      {
        "id": 514,
        "piece": " le"
      },
      {
        "id": 3016,
        "piece": " client"
      },
      {
        "id": 42182,
        "piece": " doit"
      },
      {
        "id": 9604,
        "piece": " attend"
      },
      {
        "id": 265,
        "piece": "re"
      },
      {
        "id": 33670,
        "piece": " avant"
      },
      {
        "id": 409,
        "piece": " de"
      },
      {
        "id": 9517,
        "piece": " ré"
      },
      {
        "id": 434,
        "piece": "ess"
      },
      {
        "id": 1155,
        "piece": "ayer"
      },
      {
        "id": 13,
        "piece": "."
      },
      {
        "id": 8345,
        "piece": " »"
      }
    ],
    "Summarize in one sentence: \"The server returns 429 when the request quota is exceeded; the client must wait before retrying.\"": [
      {
        "id": 9370,
        "piece": "Sum"
      },
      {
        "id": 5730,
        "piece": "mar"
      },
      {
        "id": 553,
        "piece": "ize"
      },
      {
        "id": 304,
        "piece": " in"
      },
      {
        "id": 832,
        "piece": " one"
      },
      {
        "id": 11914,
        "piece": " sentence"
      },
      {
        "id": 25,
        "piece": ":"
      },
      {
        "id": 330,
        "piece": " \""
      },
      {
        "id": 791,
        "piece": "The"
      },
      {
        "id": 3622,
        "piece": " server"
      },
      {
        "id": 4780,
        "piece": " returns"
      },
      {
        "id": 220,
        "piece": " "
      },
      {
        "id": 16371,
        "piece": "429"
      },
      {
        "id": 994,
        "piece": " when"
      },
      {
        "id": 279,
        "piece": " the"
      },
      {
        "id": 1715,
        "piece": " request"
      },
      {
        "id": 43142,
        "piece": " quota"
      },
      {
        "id": 374,
        "piece": " is"
      },
      {
        "id": 34908,
        "piece": " exceeded"
      },
      {
        "id": 26,
        "piece": ";"
      },
      {
        "id": 279,
        "piece": " the"
      },
      {
        "id": 3016,
        "piece": " client"
      },
      {
        "id": 2011,
        "piece": " must"
      },
      {
        "id": 3868,
        "piece": " wait"
      },
      {
        "id": 1603,
        "piece": " before"
      },
      {
        "id": 23515,
        "piece": " retry"
      },
      {
        "id": 287,
        "piece": "ing"
      },
      {
        "id": 1210,
        "piece": ".\""
      }
    ]
  },
  "suivant": {
    "La capitale de l'Australie est": [
      {
        "token": " le",
        "p": 0.10089049783852018
      },
      {
        "token": " Sydney",
        "p": 0.08603580570113441
      },
      {
        "token": " la",
        "p": 0.038110304845525765
      },
      {
        "token": " de",
        "p": 0.03571882196559232
      },
      {
        "token": " l",
        "p": 0.032893711738447594
      },
      {
        "token": " d",
        "p": 0.025420084218411777
      },
      {
        "token": " maintenant",
        "p": 0.019649409264426893
      },
      {
        "token": " en",
        "p": 0.01717490826093759
      },
      {
        "token": " Melbourne",
        "p": 0.015173290608848897
      },
      {
        "token": " un",
        "p": 0.014647124846013378
      }
    ],
    "Le langage de balisage des pages web est le": [
      {
        "token": " lang",
        "p": 0.06027890679910106
      },
      {
        "token": " site",
        "p": 0.035935725457227716
      },
      {
        "token": " W",
        "p": 0.02769667393941516
      },
      {
        "token": " contenu",
        "p": 0.02021396670180682
      },
      {
        "token": " code",
        "p": 0.02014159374071113
      },
      {
        "token": " \"",
        "p": 0.019767604391654616
      },
      {
        "token": " HTML",
        "p": 0.013163518137169167
      },
      {
        "token": " principal",
        "p": 0.013063208978636439
      },
      {
        "token": " Web",
        "p": 0.012438235323436561
      },
      {
        "token": " process",
        "p": 0.010729650847663254
      }
    ],
    "Pour centrer un bloc horizontalement en CSS, on écrit margin:": [
      {
        "token": " ",
        "p": 0.6291950362646646
      },
      {
        "token": " auto",
        "p": 0.2870183868389218
      },
      {
        "token": "0",
        "p": 0.017240147638360678
      },
      {
        "token": " center",
        "p": 0.006907475403506842
      },
      {
        "token": " .",
        "p": 0.006428866649980909
      },
      {
        "token": " left",
        "p": 0.004453264692103486
      },
      {
        "token": " \"",
        "p": 0.003880481793502816
      },
      {
        "token": "100",
        "p": 0.00277220020697279
      },
      {
        "token": "50",
        "p": 0.0025824793430150954
      },
      {
        "token": " inherit",
        "p": 0.002329402863975903
      }
    ]
  },
  "comparer": {
    "Invente un nom de marque pour une agence web étudiante, en un seul mot, puis une phrase d'accroche.": {
      "maxTokens": 60,
      "graine": 42,
      "basse": {
        "temperature": 0,
        "textes": [
          "Nom de marque: WebStudio\n\nPhrase d'accroche: \"Elevate your online presence with WebStudio, the leading web agency that empowers you to create stunning, user-friendly websites that drive engagement and boost your digital success.\"",
          "Nom de marque: WebStudio\n\nPhrase d'accroche: \"Elevate your online presence with WebStudio, the leading web agency that empowers you to create stunning, user-friendly websites that drive engagement and boost your digital success.\"",
          "Nom de marque: WebStudio\n\nPhrase d'accroche: \"Elevate your online presence with WebStudio, the leading web agency that empowers you to create stunning, user-friendly websites that drive engagement and boost your digital success.\""
        ]
      },
      "haute": {
        "temperature": 1.3,
        "textes": [
          "BraveWeb",
          "Adaptez-nous pour être un équipe d'assistants web, avec un nom de marque.\n\n\"Web Assistants Web Assistants\"",
          "Agence web étudiante nom d'égale.\n\nEt, comme l'appel, nous sommes passionnés par cette avance dans la conception et l'expansion de notre plateforme web."
        ]
      }
    },
    "Quel attribut HTML empêche une vidéo de jouer du son au chargement de la page ? Réponds en une phrase.": {
      "maxTokens": 60,
      "graine": 42,
      "basse": {
        "temperature": 0,
        "textes": [
          "HTML does not directly control the audio playback on a video. It primarily focuses on the structure and layout of the web page, but it does not have the capability to control audio playback.",
          "HTML does not directly control the audio playback on a video. It primarily focuses on the structure and layout of the web page, but it does not have the capability to control audio playback.",
          "HTML does not directly control the audio playback on a video. It primarily focuses on the structure and layout of the web page, but it does not have the capability to control audio playback."
        ]
      },
      "haute": {
        "temperature": 1.3,
        "textes": [
          "La propriété \"autoplay\" dans le langage HTML est une fonction qui permet au navigateur de démarrer une vidéo lorsque la souris touche la zone dédiée à la lecture de la vidéo.",
          "The attribute \"autoplay\" in HTML does not control whether a video automatically plays when it is loaded. It is meant to control the playback of video content without requiring manual intervention.",
          "The attribute 'src' in HTML is responsible for the origin of the video and its source, but it does not directly control how the audio is displayed on the page."
        ]
      }
    },
    "Classe ce message dans une seule catégorie parmi : bug, question, demande. Message : « Le bouton Envoyer ne fait rien sur mon téléphone. » Réponds par un seul mot.": {
      "maxTokens": 60,
      "graine": 42,
      "basse": {
        "temperature": 0,
        "textes": [
          "Merci pour votre aide.",
          "Merci pour votre aide.",
          "Merci pour votre aide."
        ]
      },
      "haute": {
        "temperature": 1.3,
        "textes": [
          "On peut aider avec la réponse suivante. \"Envoyer.\"",
          "Recommande:",
          "Voici les messages dans une seule catégorie parmi Bug, Question, Demande. Message : \"Le bouton Envoyer ne fait rien sur mon téléphone.\" Répondu :"
        ]
      }
    }
  }
};
