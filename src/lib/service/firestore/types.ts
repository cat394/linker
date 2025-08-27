import type {
	DocumentData,
	FieldValue,
	PartialWithFieldValue,
	Timestamp
} from 'firebase/firestore';

interface BaseFields {
	id: string;
	created_at: FieldValue;
	updated_at: FieldValue;
}

type SavedDocument<T extends DocumentData = DocumentData> = T & BaseFields;

type ConvertTimestampToDate<T> = T extends Timestamp ? Date | null : T;

type ConvertedDocument<T extends DocumentData = DocumentData> = {
	[K in keyof T]: ConvertTimestampToDate<T[K]>;
};

interface Media {
	file_id: string;
	url: string;
	alt: string;
}

interface Owner {
	id: string;
	name: string;
}

interface BasePublicUser {
	name: string;
	bio: string;
	sns_urls: string[];
}

interface BasePrivateUser {
	email: string;
	status: 'active' | 'deleted';
	plan: 'free';
}

interface RelatedLink {
	name: string;
	url: string;
}

interface BaseLinkCardMetadata {
	title: string;
	thumbnail: Media;
	description: string;
	is_public: boolean;
	keywords: string[];
	owner: Owner;
	likes: number;
}

interface BaseLinkCardContent {
	summary: string;
	content: string;
	url: string;
	views: Media[];
	related_links: RelatedLink[];
}

interface BaseLike {
	id: string;
}

interface BaseRegisteredUserName {
	id: string;
	name: string;
}

interface BaseLinkList {
	name: string;
	description: string;
	link_card_ids: string[];
	is_public: boolean;
	keywords: string[];
	owner: Owner;
	likes: number;
}

interface BaseFileMetadata {
	storage_path: string;
	url: string;
	content_type: string;
	size: number;
	used: boolean;
	type: string;
	is_public: boolean;
	owner_id: string;
}

type UserDocument = SavedDocument<BasePublicUser>;

type PrivateUserDocument = SavedDocument<BasePrivateUser>;

type LinkCardMetadataDocument = SavedDocument<BaseLinkCardMetadata>;

type LinkCardContentDocument = SavedDocument<BaseLinkCardContent>;

type LikeDocument = SavedDocument<BaseLike>;

type LinkListDocument = SavedDocument<BaseLinkList>;

type FileMetadataDocument = SavedDocument<BaseFileMetadata>;

type RegisteredUserNameDocument = SavedDocument<BaseRegisteredUserName>;

type User = ConvertedDocument<UserDocument>;

type PrivateUser = ConvertedDocument<PrivateUserDocument>;

type LinkCardMetadata = ConvertedDocument<LinkCardMetadataDocument>;

type Like = ConvertedDocument<LikeDocument>;

type LinkList = ConvertedDocument<LinkListDocument>;

type LinkCardContent = ConvertedDocument<LinkCardContentDocument>;

type FileMetadata = ConvertedDocument<FileMetadataDocument>;

type RegisterUserName = ConvertedDocument<RegisteredUserNameDocument>;

type LinkListWithLinkCardMetadata = LinkList & { link_card_metadata_list: LinkCardMetadata[] };

type Updated<T extends DocumentData> = PartialWithFieldValue<T> & object;

export type {
	SavedDocument,
	BaseFields,
	ConvertedDocument,
	UserDocument,
	LinkListDocument,
	LikeDocument,
	LinkCardMetadata,
	LinkCardMetadataDocument,
	BasePublicUser,
	BaseLinkList,
	BaseLike,
	BasePrivateUser,
	BaseLinkCardContent,
	BaseLinkCardMetadata,
	User,
	LinkList,
	LinkListWithLinkCardMetadata,
	Media,
	Like,
	RelatedLink,
	PrivateUserDocument,
	PrivateUser,
	LinkCardContent,
	LinkCardContentDocument,
	BaseFileMetadata,
	FileMetadataDocument,
	FileMetadata,
	Updated,
	BaseRegisteredUserName,
	RegisteredUserNameDocument,
	RegisterUserName,
	Owner
};
