import {
  createBrowserRouter,
  RouterProvider,
  redirect,
} from "react-router";

import Home from "../pages/Home";
import Login from "../components/Login";
import Root from "../Layout/Root";
import ContactSection from "../pages/ContactSection";
import StudioPage from "../pages/StudioPage";
import AboutPage from "../pages/AboutPage";
import CaseStudyPage from "../pages/CaseStudyPage";
import WorkPage from "../pages/WorkPage";

export const router = createBrowserRouter([
  {
    path: "/",
   Component: Root,
   children: [
    {
        index: true,
        path: '/',
        Component: Home
    },
    {
      path:'contactSection',
      Component: ContactSection
    },
    {
      path:'about',
      Component: AboutPage
    },
    {
      path:'work',
      Component: WorkPage
    },
    {
      path:'work/:slug',
      Component: CaseStudyPage
    },
    // Old addresses for the founder/team content now live at /about.
    { path:'aboutSection', loader: () => redirect('/about') },
    { path:'team', loader: () => redirect('/about#team') },
    {
      path:'studio',
      Component: StudioPage
    }
   ]
  },
]);