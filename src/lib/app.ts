import { notify } from './notify';
import {
	LinkCardLikesCollection,
	LinkCardsCollection,
	LinkListLikesCollection,
	LinkListsCollection,
	UsersCollection,
	PrivateUserCollection,
	SubscribeService,
	FirebaseSubscriber,
	BatchFactory,
	LinkCardMetadataCollection
} from './service/firestore';
import { AppStore } from './app-store.svelte';
import { goto } from '$app/navigation';
import { link } from './link';
import { init_zod_error_message } from './validator/validator';
import { UserStorageService } from './service/storage/user-storage-service';
import {
	UserRepository,
	LikesRepository,
	LinkListRepository,
	LinkCardRepository
} from './repositories';
import { AuthService } from './service/auth';
import { AuthManager } from './managers/auth-manager';
import { RegisteredUserNamesCollection } from './service/firestore/registered-user-names-collection';

const firebase_subscriber = new FirebaseSubscriber();
const subscriber_service = new SubscribeService(firebase_subscriber);
const batch_factory = new BatchFactory();
const users_collection = new UsersCollection();
const private_user_collection = new PrivateUserCollection();
const registered_user_names_collection = new RegisteredUserNamesCollection();
const user_repository = new UserRepository(
	users_collection,
	private_user_collection,
	registered_user_names_collection,
	batch_factory
);
const link_card_metadata_collection = new LinkCardMetadataCollection();
const link_lists_collection = new LinkListsCollection(link_card_metadata_collection);
const link_list_repository = new LinkListRepository(link_lists_collection, batch_factory);
const link_cards_collection = new LinkCardsCollection();
const link_card_repository = new LinkCardRepository(
	link_card_metadata_collection,
	link_cards_collection,
	batch_factory
);
const auth_service = new AuthService();
const auth_manager = new AuthManager(auth_service);
let app_store = new AppStore();

function subsribe_auth() {
	subscriber_service.subscribe_auth(async (user) => {
		if (user) {
			await user.reload();

			const user_id = user.uid;
			app_store.auth.is_authed = true;

			if (!user.emailVerified) {
				return;
			}

			app_store.auth.verify_email = true;
			app_store.auth.email = user.email!;

			const link_card_likes_collection = new LinkCardLikesCollection(
				user_id,
				link_card_metadata_collection
			);
			const link_list_likes_collection = new LinkListLikesCollection(
				user_id,
				link_lists_collection
			);

			app_store.user_id = user.uid;
			app_store.storage = new UserStorageService(user_id);
			app_store.likes_repository = new LikesRepository(
				link_card_likes_collection,
				link_list_likes_collection,
				link_card_metadata_collection,
				link_lists_collection,
				batch_factory
			);

			const public_user_data = await user_repository.find_public_user_data_by_id(user_id);

			if (!public_user_data) {
				notify.info('サービスを利用するために、アカウントを作成してください。');
				await goto(link('account/create'));
			} else {
				app_store.has_account = true;
				app_store.owner.data = { id: public_user_data.id, name: public_user_data.name };
			}
		} else {
			app_store.reset();
		}

		app_store.is_initialized_monitored_auth_state = true;
	});
}

function initialize_application() {
	subsribe_auth();
	init_zod_error_message();
}

function cleanup_application() {
	subscriber_service.unsubscribe_all();
	app_store.is_initialized_monitored_auth_state = false;
}

export {
	initialize_application,
	cleanup_application,
	auth_manager,
	app_store,
	user_repository,
	link_card_repository,
	link_list_repository
};
