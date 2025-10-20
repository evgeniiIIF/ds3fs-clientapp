import { createBrowserRouter } from "react-router";
import { Layout } from "./layout/Layout";
import { BucketFilesPage, MainPage, FilePage, NotificationsPage } from "./pages";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <MainPage />,
      },
      {
        path: "buckets/:bucketId",
        element: <BucketFilesPage />,
      },
    ],
  },
  {
    path: "b/:bucketId/*",
    element: <BucketFilesPage />,
  },
  {
    path: "f/:bucketId/*",
    element: <FilePage />,
  },
  {
    path: "notifications",
    element: process.env.REACT_APP_TING_IS_ON === "1" ? <NotificationsPage /> : <h1>404</h1>,
  },
  {
    path: "*",
    element: <h1>404</h1>,
  },
]);
