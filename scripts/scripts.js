import { CONFIG } from "./config/config.js";
import { HttpClient } from "./api/HttpClient.js";
import { PostRepository } from "./repositories/PostRepository.js";
import { Story } from "./models/Story.js";
import { ImageValidator } from "./services/ImageValidator.js";
import { PostService } from "./services/PostService.js";
import { PopupWithForm } from "./componets/PopupWithForm.js";
import { PopupWithGallery } from "./componets/PopupWithGallery.js";
import { PopupEditHighlights } from "./componets/PopupEditHighlights.js";
import { ProfileView } from "./componets/ProfileView.js";
import Section from "./componets/Section.js";
import { Carousel } from "./componets/Carousel.js";
import { StatusView } from "./componets/StatusView.js";
import { Notifier } from "./componets/Notifier.js";
import { AddPostForm } from "./componets/AddPostForm.js";
import { PostCard } from "./componets/PostCard.js";
import { StoryCard } from "./componets/StoryCard.js";
import { PostsController } from "./controllers/PostsController.js";
import { StoriesController } from "./controllers/StoriesController.js";

/**
 * Raíz de composición: único lugar donde se crean los objetos y se conectan entre sí.
 */
const {
  api,
  selectors,
  classes,
  popups,
  profile,
  posts,
  ui,
  messages,
  stories,
  storage,
} = CONFIG;
const popupOptions = {
  hiddenClass: classes.modalHidden,
  contentSelector: popups.contentSelector,
  closeSelector: popups.closeSelector,
  lockedClass: classes.popupLocked,
  errorSelector: popups.formErrorSelector,
};

// ===== Infraestructura =====
// Middleware (siguiente cuatrimestre): se registra aquí sin tocar nada más, por ejemplo
//   httpClient.use({ request: (ctx) => { /* agregar token */ return ctx; } });
const httpClient = new HttpClient({
  baseUrl: api.baseUrl,
  timeoutMs: api.timeoutMs,
});
const imageValidator = new ImageValidator({
  timeoutMs: posts.imageCheckTimeoutMs,
});

// Las imágenes que se agregan o quitan de las destacadas se guardan en este navegador.
const storyStorage = {
  load() {
    try {
      return JSON.parse(localStorage.getItem(storage.storiesKey)) ?? {};
    } catch {
      return {};
    }
  },
  save(imagesByType) {
    try {
      localStorage.setItem(storage.storiesKey, JSON.stringify(imagesByType));
    } catch {
      /* sin almacenamiento disponible: los cambios duran solo esta sesión */
    }
  },
};

// ===== Popup de edición de perfil =====
const profileView = new ProfileView({
  nameSelector: selectors.profileName,
  bioSelector: selectors.profileBio,
  quoteSelector: selectors.profileQuote,
});

/** Devuelve el mensaje de error del usuario, o "" si es válido. */
const validateUsername = (value) => {
  const { length } = value.trim();
  if (length < profile.usernameMin) {
    return messages.usernameTooShort.replace("{min}", profile.usernameMin);
  }
  if (length > profile.usernameMax) {
    return messages.usernameTooLong.replace("{max}", profile.usernameMax);
  }
  return "";
};

const editPopup = new PopupWithForm(
  selectors.editPopup,
  popupOptions,
  ({ name, bio, quote }) => {
    const error = validateUsername(name);
    if (error) return error;
    profileView.setProfile({
      name: name.trim(),
      bio: bio.trim() || profile.defaultBio,
      quote: quote.trim() || profile.defaultQuote,
    });
    editPopup.unlock();
  },
);
editPopup.setEventListeners();
document
  .querySelector(selectors.avatarTrigger)
  .addEventListener("click", () => editPopup.open());

// Al abrir la página el popup funciona como un login: no se cierra hasta tener un usuario válido.
editPopup.lock();
editPopup.open();

// ===== Historias (estáticas, definidas en config.js) =====
const storyPopup = new PopupWithGallery(selectors.storyPopup, popupOptions, {
  galleryContainerSelector: popups.galleryContainerSelector,
  emptyMessage: messages.noStoryImages,
  createCarousel: ({ images, label }) =>
    new Carousel(images, {
      alt: label,
      classes: popups.carousel.classes,
      labels: messages.carousel,
      swipeThresholdPx: popups.carousel.swipeThresholdPx,
      maxDots: popups.carousel.maxDots,
    }),
});
storyPopup.setEventListeners();

const savedImages = storyStorage.load();

const storiesController = new StoriesController({
  stories: stories.map(
    (story) =>
      new Story({
        ...story,
        images: Array.isArray(savedImages[story.type])
          ? savedImages[story.type]
          : story.images,
      }),
  ),
  section: new Section(
    { renderer: (story) => storiesController.renderStory(story) },
    selectors.storiesContainer,
  ),
  popup: storyPopup,
  createCard: (story, onSelect) =>
    new StoryCard(story, {
      templateSelector: selectors.storyTemplate,
      onSelect,
    }),
  storage: storyStorage,
  imageValidator,
  messages,
});

// ===== Popup "Editar destacadas" =====
const highlightsPopup = new PopupEditHighlights(
  selectors.highlightsPopup,
  popupOptions,
  {
    selectors: popups.highlights,
    highlights: storiesController,
    notifier: new Notifier(popups.highlights.message, ui.messageDurationMs),
    messages,
  },
);
highlightsPopup.setEventListeners();
document
  .querySelector(selectors.editHighlightsButton)
  .addEventListener("click", () => highlightsPopup.open());

// ===== Publicaciones (desde la API) =====
const postService = new PostService({
  repository: new PostRepository(httpClient, api.resources.posts),
  imageValidator,
  query: api.postsQuery,
  defaultCaption: posts.defaultCaption,
  invalidImageMessage: messages.invalidImage,
});

const formatDate = (date) =>
  date ? date.toLocaleDateString() : messages.justNow;
const randomCount = (max) => Math.floor(Math.random() * max);

const postsController = new PostsController({
  postService,
  section: new Section(
    { renderer: (post) => postsController.renderPost(post) },
    selectors.postsContainer,
  ),
  status: new StatusView(selectors.postsContainer, {
    texts: messages.posts,
    retryText: messages.retry,
  }),
  notifier: new Notifier(selectors.addPostMessage, ui.messageDurationMs),
  confirm: (text) => window.confirm(text),
  createCard: (post, handlers) =>
    new PostCard(post, {
      templateSelector: selectors.postTemplate,
      profile,
      classes,
      messages,
      posts,
      formatDate,
      randomCount,
      handlers,
    }),
  messages,
});

new AddPostForm(
  {
    buttonSelector: selectors.addPostButton,
    imageInputSelector: selectors.addPostImageInput,
    captionInputSelector: selectors.addPostCaptionInput,
  },
  (values) => postsController.add(values),
).setEventListeners();

// ===== Arranque =====
storiesController.render();
postsController.load(); // asíncrono: muestra el spinner y pide las publicaciones a MockAPI
