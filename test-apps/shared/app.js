// The component tree that every fixture renders. It takes React as an argument
// so each test-apps/react-N folder renders it with its own React version.
// Every DOM node that a test hovers has a data-testid.
export function createApp(React) {
	const h = React.createElement;

	class ClassCard extends React.Component {
		render() {
			return h("section", null, h("span", { "data-testid": "class-text" }, "Class component"));
		}
	}

	function NavItem(props) {
		return h(
			"button",
			{ "data-testid": "nav-item", onClick: props.onNavigate },
			h("span", { "data-testid": "nav-label" }, "Home"),
		);
	}

	function Sidebar(props) {
		return h("nav", null, h(NavItem, props));
	}

	function Layout(props) {
		return h("main", null, h(Sidebar, props), props.children);
	}

	const MemoBadge = React.memo(function Badge() {
		return h("em", { "data-testid": "memo-badge" }, "Memo component");
	});

	const ForwardedInput = React.forwardRef(function FancyInput(props, ref) {
		return h("input", { ref, "data-testid": "forward-ref-input", placeholder: "forwardRef component" });
	});

	function Inner() {
		return h("p", { "data-testid": "display-named" }, "Component with a displayName");
	}
	Inner.displayName = "DisplayNamed";

	// An arrow function inside an array literal gets no inferred name.
	const anonymous = [() => h("p", { "data-testid": "anonymous" }, "Anonymous component")][0];

	return function App(props) {
		return h(
			Layout,
			props,
			h(ClassCard),
			h(MemoBadge),
			h(ForwardedInput),
			h(Inner),
			h(anonymous),
		);
	};
}
