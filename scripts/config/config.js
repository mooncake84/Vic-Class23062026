/**
 * Única fuente de verdad: URL de la API, recursos, selectores, clases, textos y reglas.
 * Ningún otro archivo debe repetir estos valores.
 */
const deepFreeze = (obj) => {
  Object.values(obj).forEach(
    (v) => typeof v === "object" && v !== null && deepFreeze(v),
  );
  return Object.freeze(obj);
};

export const CONFIG = deepFreeze({
  api: {
    // Con el middleware (siguiente cuatrimestre) solo cambia esta URL o se registra un interceptor en scripts.js.
    baseUrl: "https://6aec8821fc3b911e6fd54868.mockapi.io/api/v1",
    timeoutMs: 10000,
    resources: { posts: "posts", stories: "stories" },
    postsQuery: { sortBy: "createdAt", order: "desc" },
  },

  // Historias estáticas (no vienen de MockAPI): iconos y fotos del proyecto.
  stories: [
    {
      type: "coches",
      label: "Coches",
      icon: "images/icons/car-svgrepo-com.svg",
      images: [
        "images/707-car.jpg",
        "images/honda nsx 1993.jpg",
        "images/mustang-dark-horse.jpg",
      ],
    },
    {
      type: "gatos",
      label: "Gatos",
      icon: "images/icons/cat-face-svgrepo-com.svg",
      images: ["images/elizabeth.jpg", "images/images_eli.jpg"],
    },
    {
      type: "hacking",
      label: "Hacking",
      icon: "images/icons/laptop-device-pc-svgrepo-com.svg",
      images: ["images/hacking.webp", "images/707.png"],
    },
    {
      type: "juegos",
      label: "Juegos",
      icon: "images/icons/game-svgrepo-com.svg",
      images: ["images/lolol.jpg", "images/707.png"],
    },
    {
      type: "comida",
      label: "Comida",
      icon: "images/icons/food-wine-cheese-bread-national-culture-paris-svgrepo-com.svg",
      images: ["images/chips.jpg"],
    },
    {
      type: "ropa",
      label: "Ropa",
      icon: "images/icons/clothes-shirt-svgrepo-com.svg",
      images: ["images/maid_707.jpg"],
    },
  ],

  profile: {
    username: "@707_luciel",
    avatar: "images/saeyoung_choi.jpg",
    defaultName: "Saeyoung Choi",
    defaultBio: "🧡 hacker · amante de los coches · gatos 🐱",
    defaultQuote: "“La vida es un juego, y yo soy el mejor jugador.”",
    usernameMin: 4,
    usernameMax: 30,
  },

  posts: {
    truncateAt: 100,
    ellipsis: "...",
    defaultCaption: "Sin descripción",
    counterMax: { comments: 50, shares: 30 },
    imageCheckTimeoutMs: 8000,
  },

  ui: { messageDurationMs: 3000 },

  classes: {
    modalHidden: "modal--hidden",
    textTruncated: "post__text--truncated",
    textExpanded: "post__text--expanded",
    liked: "liked",
    popupLocked: "modal--locked",
  },

  popups: {
    contentSelector: ".modal__content",
    closeSelector: ".modal__close-btn",
    galleryContainerSelector: "#storyContent",
    carousel: {
      swipeThresholdPx: 40,
      maxDots: 8,
      classes: {
        root: "carousel",
        image: "carousel__image",
        prev: "carousel__btn carousel__btn--prev",
        next: "carousel__btn carousel__btn--next",
        counter: "carousel__counter",
        dots: "carousel__dots",
        dot: "carousel__dot",
        dotActive: "carousel__dot--active",
      },
    },
    formErrorSelector: ".form__error",
    highlights: {
      select: "#highlightSelect",
      list: "#highlightsList",
      input: "#highlightImageUrl",
      addButton: "#addHighlightImageBtn",
      message: "#highlightsMessage",
    },
  },

  storage: { storiesKey: "highlights" },

  selectors: {
    avatarTrigger: "#avatarTrigger",
    editPopup: "#editPopup",
    storyPopup: "#storyPopup",
    highlightsPopup: "#highlightsPopup",
    editHighlightsButton: "#editHighlightsBtn",
    profileName: ".profile__name",
    profileBio: ".profile__bio p:first-child",
    profileQuote: ".profile__bio p:nth-child(2)",
    storiesContainer: "#storiesContainer",
    storyTemplate: "#story-template",
    postsContainer: "#postsContainer",
    postTemplate: "#post-template",
    addPostButton: "#addPostBtn",
    addPostImageInput: "#postImageUrl",
    addPostCaptionInput: "#postCaption",
    addPostMessage: "#addPostMessage",
  },

  messages: {
    justNow: "hace un momento",
    showMore: "Ver más",
    showLess: "Ver menos",
    deleteConfirm: "¿Eliminar esta publicación?",
    missingImage: " Por favor, ingresa una URL de imagen.",
    verifyingImage: "Verificando imagen...",
    invalidImage: "La imagen no se pudo cargar. Verifica la URL.",
    postAdded: " Publicación agregada correctamente.",
    postAddError: " No se pudo guardar la publicación. Intenta de nuevo.",
    postLikeError: " No se pudo actualizar el me gusta.",
    postDeleteError: " No se pudo eliminar la publicación.",
    carousel: {
      prev: "Imagen anterior",
      next: "Imagen siguiente",
      counter: "{current} / {total}",
      goTo: "Ir a la imagen {n}",
    },
    highlightRemoveError: " No se pudo quitar la imagen. Intenta de nuevo.",
    log: {
      postAdded: " Publicación agregada → Nombre: {name} | Link: {url}",
      highlightAdded:
        " Imagen agregada a la destacada → Nombre: {name} | Link: {url}",
      highlightRemoved:
        " Imagen eliminada de la destacada → Nombre: {name} | Link: {url}",
    },

    noStoryImages: "Esta historia no tiene imágenes.",
    usernameTooShort: " El usuario debe tener al menos {min} caracteres.",
    usernameTooLong: " El usuario no puede tener más de {max} caracteres.",
    duplicateImage: " Esa imagen ya está en esta destacada.",
    highlightImageAdded: " Imagen agregada a la destacada.",
    highlightImageRemoved: "Imagen eliminada de la destacada.",
    highlightError: " No se pudo completar la acción. Intenta de nuevo.",
    posts: {
      loading: "Cargando publicaciones…",
      empty: "No hay publicaciones aún. ¡Agrega una!",
      error: "No se pudieron cargar las publicaciones.",
    },
    retry: "Reintentar",
  },
});
