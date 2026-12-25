export {};

declare global {
	interface Window {
		__SHELL_ROOT__?: Root;
		__CURRENT_PAGE__: any;
		Modals?: Modals;
	}
}

// npx patch-package @react-three/fiber