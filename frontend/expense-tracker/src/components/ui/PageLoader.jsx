import Spinner from "./Spinner";

const PageLoader = ({ inline = false }) => (
  <div className={`flex items-center justify-center text-brand-600 ${inline ? "py-32" : "min-h-screen"}`}>
    <Spinner className="size-7" />
  </div>
);

export default PageLoader;
