import { type RouteConfig, link_generator } from '@kokomi/link-generator';

const route_config = {
	home: {
		path: '/'
	},
	auth: {
		path: '',
		children: {
			signin: {
				path: '/signin'
			},
			signup: {
				path: '/signup'
			},
			verify_email: {
				path: '/verify-email'
			},
			update_email: {
				path: '/update-email'
			},
			update_password: {
				path: '/update-password'
			}
		}
	},
	users: {
		path: '/users',
		children: {
			user: {
				path: '/:id'
			}
		}
	},
	reset_password: {
		path: '/reset-password'
	},
	account: {
		path: '/account',
		children: {
			setting: {
				path: '/setting'
			},
			create: {
				path: '/create'
			},
			link_cards: {
				path: '/link-cards',
				children: {
					create: {
						path: '/create'
					},
					link_card: {
						path: '/:id'
					}
				}
			},
			link_lists: {
				path: '/link-lists',
				children: {
					create: {
						path: '/create?link_card_id'
					},
					link_list: {
						path: '/:id'
					}
				}
			},
			likes: {
				path: '/likes',
				children: {
					link_cards: {
						path: '/link-cards'
					},
					link_lists: {
						path: '/link-lists'
					}
				}
			}
		}
	},
	search: {
		path: '/search?keywords<string>'
	},
	link_cards: {
		path: '/link-cards',
		children: {
			link_card: {
				path: '/:id?preview<boolean>'
			},
			create: {
				path: '/create'
			}
		}
	},
	images: {
		path: '/images',
		children: {
			photo_placeholder: {
				path: '/photo-placeholder.png'
			}
		}
	},
	link_lists: {
		path: '/link-lists',
		children: {
			link_list: {
				path: '/:id'
			}
		}
	},
	premium: {
		path: '/premium'
	}
} as const satisfies RouteConfig;

const link = link_generator(route_config);

export { link };
