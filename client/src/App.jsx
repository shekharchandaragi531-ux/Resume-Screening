
import { BrowserRouter, Routes, Route } from "react-router-dom";
import GuestLayout from "./components/guestlayout/GuestLayout";
import Home from "./components/guestlayout/Home";
import About from "./components/guestlayout/About";
import Services from "./components/guestlayout/Services";
import Contact from "./components/guestlayout/Contact";
import NotFound from "./components/guestlayout/NotFound";
import BulkResumeScreening from "./components/guestlayout/BulkResumeScreening";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/bulkscreen" element={<BulkResumeScreening />} />
          <Route path="/contact" element={<Contact />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
