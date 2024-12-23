import { createBrowserRouter } from "react-router-dom";
import { Layout } from "./layout/Layout";
import { BucketFilesPage } from "./pages/BucketFilesPage/BucketFilesPage";
import { MainPage } from "./pages/MainPage/MainPage";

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
    path: "*",
    element: <h1>404</h1>,
  },
]);
