import Toastify, { type Options as ToastifyOptions } from 'toastify-js';

const DEFAULT_TOASTIFY_OPTIONS: ToastifyOptions = {
	duration: 10000,
	close: true,
	gravity: 'bottom',
	position: 'right'
};

type NotifyFn = (message: string, options?: ToastifyOptions) => void;

interface Notify {
	success: NotifyFn;
	error: NotifyFn;
	info: NotifyFn;
}

const notify: Notify = {
	success: (message, options = {}) => {
		if (!message) return;
		Toastify({
			...DEFAULT_TOASTIFY_OPTIONS,
			text: message,
			style: {
				background: '#4CAF50'
			},
			...options
		}).showToast();
	},

	error: (message, options = {}) => {
		if (!message) return;
		Toastify({
			...DEFAULT_TOASTIFY_OPTIONS,
			text: message,
			style: {
				background: '#E53935'
			},
			...options
		}).showToast();
	},

	info: (message, options = {}) => {
		if (!message) return;
		Toastify({
			...DEFAULT_TOASTIFY_OPTIONS,
			text: message,
			style: {
				background: '#2196F3'
			},
			...options
		}).showToast();
	}
};

export { notify };
