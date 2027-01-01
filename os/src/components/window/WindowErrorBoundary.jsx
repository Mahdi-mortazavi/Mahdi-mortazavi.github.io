import { Component } from "react";
import WindowHeader from "./WindowHeader";
import { useT } from "../../i18n";

const Crashed = ({ title }) => {
  const t = useT();
  return (
    <>
      <WindowHeader title={title} />
      <div className="window-body grid place-items-center" role="alert">
        <div className="grid justify-items-center gap-4 p-6 text-center">
          <p>{t("win.crashed")}</p>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            {t("win.reload")}
          </button>
        </div>
      </div>
    </>
  );
};

// Without this, one window that throws (or whose code fails to download)
// unmounts the whole desktop and leaves only the wallpaper.
class WindowErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  // Closing and reopening the window tries again.
  componentDidUpdate(prev) {
    if (this.state.failed && prev.openCount !== this.props.openCount) this.setState({ failed: false });
  }

  render() {
    return this.state.failed ? <Crashed title={this.props.title} /> : this.props.children;
  }
}

export default WindowErrorBoundary;
