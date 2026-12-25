export {};

declare global {
	interface Window {
		__SHELL_ROOT__?: Root;
		__CURRENT_PAGE__: any;
		Modals?: Modals;
	}
}

declare module 'react' {
	interface CSSProperties {
		// Allow any custom CSS variable starting with "--"
		[key: `--${string}`]: string | number;
	}
}

declare module '@react-three/fiber' {
	interface CanvasProps {
		tabIndex?: number;
	}
}