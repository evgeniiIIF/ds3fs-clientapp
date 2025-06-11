
export enum ActionPermissionEnum {
  None = 0,
  GetListObject = 2,
  GetObject = 4,
  GetListBucket = 8,
  AddFilesOrFolders = 16,
  EditFolder = 32,
  DeleteFolder = 64,
  Download = 128,
  SetPermissions = 256,
  GetFileVersions = 512,
  MovingObjects = 1024,
  EditFoldersOrFilesInFolder = 2048,
}

export enum PermissionTableColType {
  INFO = 'info',
  BOOLEAN = 'boolean',
  DATE = 'date'
}
export const columns = [
  { header: 'Наименование', header2: "ФИО", accessor: 'Наименование', type: PermissionTableColType.INFO },
  { header: 'Скачивание', accessor: 'Скачивание', type: PermissionTableColType.BOOLEAN },
  { header: 'Просмотр', accessor: "Просмотр", type: PermissionTableColType.BOOLEAN },
  { header: 'Редактирование', accessor: "Редактирование", type: PermissionTableColType.BOOLEAN },
  { header: 'Удаление', accessor: "Удаление", type: PermissionTableColType.BOOLEAN },
  { header: 'Просмотр версий', accessor: 'Просмотр версий', type: PermissionTableColType.BOOLEAN },
  { header: 'Назначение прав', accessor: 'Назначение прав', type: PermissionTableColType.BOOLEAN },
  { header: 'Дата', accessor: 'Дата', type: PermissionTableColType.DATE },
];

export const dataForGroup = {
  pageIndex: 1,
  pageSize: 300,
  totalCount: 2,
  totalPages: 1,
  items: [
    {
      id: "019717a3-9c4b-7dd34-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "Константинопольский К.К.",
      validityPeriod: null,
      actions: [8, "Скачивание"],
    },
    {
      id: "021717a3-9c4b-7ddd34-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: '10.05.2025',
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "04444-9c4b-aaag7d34-8347-409d7125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    }

  ],

  hasPreviousPage: true,
  hasNextPage: false,
};

export const data = {
  pageIndex: 1,
  pageSize: 300,
  totalCount: 2,
  totalPages: 1,
  items: [
    {
      id: "019717a3-9c4b-7dd34-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "Константинопольский К.К.",
      validityPeriod: null,
      actions: [8, "Скачивание"],
    },
    {
      id: "021717a3-9c4b-7ddd34-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: '10.05.2025',
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "04444-9c4b-aaag7d34-8347-409d7125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "0444488-sds9c4b-7d34-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "0477444-9c4ffb-7d34-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "0499444-9csss4b-7d34-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "041444-9c4b-7d34ggg-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "044442-9c4b-7d3sdfdfds4-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    }, {
      id: "012-9c4b-7d34-ssdfdf8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "04434-9c4b-7dfffd34-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "044442gds-9c4b-7d34-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "044d442-9c4b-7dsdg34-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "0444f42-9c4b-7sdfd34-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "0444d42-9c4b-7d34-83sdf47-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "0444f42-9c4b-7d3dsf4-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Просмотр", 'Удаление'],
    },
    {
      id: "044442d-9dfc4b-7d34-8347-4097125de77a",
      principalId: "44da6b23-ecd8-42ef-8d9a-15cde191b622",
      objectId: "019710f2-d458-7cfe-950e-c3142c8dd860",
      objectName: "user-test-1-bucket",
      objectPrefix: null,
      principalName: "polcy1",
      validityPeriod: null,
      actions: [8, "Скачивание", "Просмотр", 'Удаление'],
    },
  ],

  hasPreviousPage: true,
  hasNextPage: false,
};


export const mockProps = {
  "dataSource": {
    "name": "",
    "prefix": "",
    "files": [
      {
        "prefix": "2018-11-04 12-51-45.JPG",
        "name": "2018-11-04 12-51-45.JPG",
        "etag": "ba3667c298697b479a6f0d13268e18c8",
        "size": 194562,
        "format": "image/jpeg",
        "lastModifiedDate": "2025-05-14T08:16:57.906+00:00",
        "versionId": null,
        "id": null
      },
      {
        "prefix": "5.19.2-peshehodnyj-perehod.jpg",
        "name": "5.19.2-peshehodnyj-perehod.jpg",
        "etag": "34692fe5438d279cbd6a71c44c8b83e2",
        "size": 159888,
        "format": "image/jpeg",
        "lastModifiedDate": "2025-05-16T13:32:44.234+00:00",
        "versionId": null,
        "id": null
      },
      {
        "prefix": "7.10-kemping-1024x1024.jpg",
        "name": "7.10-kemping-1024x1024.jpg",
        "etag": "de194ac6cb157c4a19390677793a61ff",
        "size": 67509,
        "format": "image/jpeg",
        "lastModifiedDate": "2025-04-24T15:28:41.803+00:00",
        "versionId": null,
        "id": null
      },
      {
        "prefix": "8a7d6093-6fbf-4666-bdac-c575dee89f48 — копия.jpg",
        "name": "8a7d6093-6fbf-4666-bdac-c575dee89f48 — копия.jpg",
        "etag": "19aed3499cba5f7c9019dc873da9acfe",
        "size": 46179,
        "format": "image/jpeg",
        "lastModifiedDate": "2025-05-16T13:33:04.79+00:00",
        "versionId": null,
        "id": null
      },
      {
        "prefix": "Major Grom.avi",
        "name": "Major Grom.avi",
        "etag": "0e8ba3bb2c901f0a6f8475bd884a9776-26",
        "size": 420571136,
        "format": "video/avi",
        "lastModifiedDate": "2025-05-16T13:36:09.381+00:00",
        "versionId": null,
        "id": null
      },
      {
        "prefix": "test(1).png",
        "name": "test(1).png",
        "etag": "3e3ce76a45fe3b37cb93847a18468897",
        "size": 2153,
        "format": "image/png",
        "lastModifiedDate": "2025-05-12T13:17:15.83+00:00",
        "versionId": null,
        "id": null
      },
      {
        "prefix": "test123.PNG",
        "name": "test123.PNG",
        "etag": "99863b2867c807e18c8407cb927d90d1",
        "size": 14069,
        "format": "image/png",
        "lastModifiedDate": "2025-05-28T10:14:27.428+00:00",
        "versionId": null,
        "id": null
      }
    ],
    "folders": [
      {
        "name": "1",
        "prefix": "1/",
        "files": [],
        "folders": []
      },
      {
        "name": "123",
        "prefix": "123/",
        "files": [],
        "folders": []
      },
      {
        "name": "2",
        "prefix": "2/",
        "files": [],
        "folders": []
      },
      {
        "name": "3312",
        "prefix": "3312/",
        "files": [],
        "folders": []
      },
      {
        "name": "3313",
        "prefix": "3313/",
        "files": [],
        "folders": []
      },
      {
        "name": "3314",
        "prefix": "3314/",
        "files": [],
        "folders": []
      },
      {
        "name": "fdsfdsfsdf",
        "prefix": "fdsfdsfsdf/",
        "files": [],
        "folders": []
      },
      {
        "name": "ntcn",
        "prefix": "ntcn/",
        "files": [],
        "folders": []
      },
      {
        "name": "test1",
        "prefix": "test1/",
        "files": [],
        "folders": []
      },
      {
        "name": "test2",
        "prefix": "test2/",
        "files": [],
        "folders": []
      },
      {
        "name": "test4",
        "prefix": "test4/",
        "files": [],
        "folders": []
      },
      {
        "name": "test6",
        "prefix": "test6/",
        "files": [],
        "folders": []
      },
      {
        "name": "test7",
        "prefix": "test7/",
        "files": [],
        "folders": []
      },
      {
        "name": "video",
        "prefix": "video/",
        "files": [],
        "folders": []
      },
      {
        "name": "wewewe23121212",
        "prefix": "wewewe23121212/",
        "files": [],
        "folders": []
      },
      {
        "name": "Новая папка 20 янв",
        "prefix": "Новая папка 20 янв/",
        "files": [],
        "folders": []
      },
      {
        "name": "Очень длинная папка очень длинная папка",
        "prefix": "Очень длинная папка очень длинная папка/",
        "files": [],
        "folders": []
      },
      {
        "name": "Папка",
        "prefix": "Папка/",
        "files": [],
        "folders": []
      },
      {
        "name": "тест проигрывателя",
        "prefix": "тест проигрывателя/",
        "files": [],
        "folders": []
      },
      {
        "name": "тест сортировки",
        "prefix": "тест сортировки/",
        "files": [],
        "folders": []
      }
    ]
  },
  "selectedFolders": [],
  "singleSelectedFile": "",
  "isLoading": false,
  "allSelected": false,
  "emptyFolderCaption": "Эта папка пуста",
  "showFileLocation": false,
  "withSelection": true
};

export const getUsers = [
  {
    "id": "5f827906-9c71-472e-bce4-ea882055c91c",
    "name": "dmitrytsutsaev",
    "lastName": "lastName1",
    "firstName": "firstName1",
    "email": "admin111@mail.ru",
    "isChecked": false
  },
  {
    "id": "4-9c71-472e-bce4-ea882055c91c",
    "name": "svetlanabronnikova",
    "lastName": "lastName2",
    "firstName": "firstName2",
    "email": "admin111@mail.ru",
    "isChecked": false
  },

  {
    "id": "5-9c71-472e-bce4-ea882055c91c",
    "name": "admin3",
    "lastName": "lastName3",
    "firstName": "3firstName3",
    "email": "admin111@mail.ru",
    "isChecked": false
  },

  {
    "id": "6-9c71-472e-bce4-ea882055c91c",
    "name": "admin4",
    "lastName": "lastName34",
    "firstName": "firstName34",
    "email": "admin111@mail.ru",
    "isChecked": false
  },

  {
    "id": "7-9c71-472e-bce4-ea882055c91c",
    "name": "admin5",
    "lastName": "alastName3dmin",
    "firstName": "firstName333",
    "email": "admin111@mail.ru",
    "isChecked": false
  },









  {
    "id": "72-9c71-472e-bce4-ea882055c91c",
    "name": "admin5",
    "lastName": "alastName3dmin",
    "firstName": "firstName333",
    "email": "admin111@mail.ru",
    "isChecked": false
  },

  {
    "id": "74343-9c71-472e-bce4-ea882055c91c",
    "name": "admin5",
    "lastName": "alastName3dmin",
    "firstName": "firstName333",
    "email": "admin111@mail.ru",
    "isChecked": false
  },


  {
    "id": "71-9c71-472e-bce4-ea882055c91c",
    "name": "admin5",
    "lastName": "alastName3dmin",
    "firstName": "firstName333",
    "email": "admin111@mail.ru",
    "isChecked": false
  },
  {
    "id": "7-9c41-472e-bce4-ea882055c91c",
    "name": "admin5",
    "lastName": "alastName3dmin",
    "firstName": "firstName333",
    "email": "admin111@mail.ru",
    "isChecked": false
  },
  {
    "id": "7-9c71-472e5-bce4-ea882055c91c",
    "name": "admin5",
    "lastName": "alastName3dmin",
    "firstName": "firstName333",
    "email": "admin111@mail.ru",
    "isChecked": false
  },
  {
    "id": "7-9c71-4726e-bce4-ea882055c91c",
    "name": "admin5",
    "lastName": "alastName3dmin",
    "firstName": "firstName333",
    "email": "admin111@mail.ru",
    "isChecked": false
  },
  {
    "id": "7-9c71-472e-bce564-ea882055c91c",
    "name": "admin5",
    "lastName": "alastName3dmin",
    "firstName": "firstName333",
    "email": "admin111@mail.ru",
    "isChecked": false
  },
  {
    "id": "7-9c71-4723e-bce4-ea8342055c91c",
    "name": "admin5",
    "lastName": "alastName3dmin",
    "firstName": "firstName333",
    "email": "admin111@mail.ru",
    "isChecked": false
  },
];