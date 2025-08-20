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
    element: <NotificationsPage />,
  },
  {
    path: "*",
    element: <h1>404</h1>,
  },
]);
