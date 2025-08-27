import { user_schema } from './user-validator';
import { link_card_content_schema, link_card_metadata_schema } from './link-card-validator';
import { Validator } from './validator';
import { link_list_schema } from './link-list-validator';
import { UserCredentialValidator } from './user-credential-validator';

const link_card_content_validator = new Validator({
	schema_name: 'Link card',
	schema: link_card_content_schema
});
const link_card_metadata_validator = new Validator({
	schema_name: 'Link card',
	schema: link_card_metadata_schema
});
const link_list_validator = new Validator({ schema_name: 'Link list', schema: link_list_schema });
const user_validator = new Validator({ schema_name: 'User', schema: user_schema });
const user_credential_validator = new UserCredentialValidator();

export {
	user_validator,
	link_card_metadata_validator,
	link_list_validator,
	link_card_content_validator,
	user_credential_validator
};
