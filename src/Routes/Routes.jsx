import {
  createBrowserRouter,
  RouterProvider,
  redirect,
} from "react-router";

import Home from "../pages/Home";
import Login from "../components/Login";
import Root from "../Layout/Root";
import StudioPage from "../pages/StudioPage";
import AboutPage from "../pages/AboutPage";
import CaseStudyPage from "../pages/CaseStudyPage";
import DaliaCasePage from "../pages/DaliaCasePage";
import FairishCasePage from "../pages/FairishCasePage";
import LowtideStorePage from "../pages/LowtideStorePage";
import WorkPage from "../pages/WorkPage";
import PackagesPage from "../pages/PackagesPage";
import ContactPage from "../pages/ContactPage";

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
      path:'contact',
      Component: ContactPage
    },
    {
      path:'packages',
      Component: PackagesPage
    },
    { path:'contactSection', loader: () => redirect('/contact') },
    {
      path:'about',
      Component: AboutPage
    },
    {
      path:'work',
      Component: WorkPage
    },
    {
      path:'work/dalia-renwick',
      Component: DaliaCasePage
    },
    {
      path:'work/fairish',
      Component: FairishCasePage
    },
    {
      path:'work/lowtide-store',
      Component: LowtideStorePage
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