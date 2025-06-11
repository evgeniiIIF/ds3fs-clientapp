// import { FC, useState } from "react";
// import {
//   columns,
//   data,
//   PermissionTableColType,
// } from "../AccessRightsDialog";
// import { UIButton, UICheckbox, UIText } from "@UIKit";
// import { primaryTextProps, smallTextProps } from "@share/textProps";
// import "./PermissionTable.scss";
// import { IconAdd } from "@consta/icons/IconAdd";

// interface PermissionTableProps {
//   isActive: boolean;
//   openAddPanel: () => void;
// }

// export enum PermissionTableTabs {
//   USERS = "users",
//   GROUPS = "groups",
// }

// export const PermissionTable: FC<PermissionTableProps> = ({
//   isActive,
//   openAddPanel,
// }) => {
//   const [currentTab, setCurrentTab] = useState<PermissionTableTabs>(
//     PermissionTableTabs.USERS
//   );

//   const setCurrentTab1 = (str: any) => {
//     setCurrentTab(str);
//     console.log(str);
//   };

//   return (
//     <div className="permission-table">
//       <div className="permission-table__controls">
//         <div className="permission-table__tabs">
//           <div
//             className={`permission-table__tab ${currentTab === PermissionTableTabs.USERS ? "permission-table__tab--active" : ""}`}
//             onClick={() => setCurrentTab1(PermissionTableTabs.USERS)}
//           >
//             <UIText {...primaryTextProps} view="primary">
//               Пользователи
//             </UIText>
//           </div>
//           <div
//             className={`permission-table__tab ${currentTab === PermissionTableTabs.GROUPS ? "permission-table__tab--active" : ""}`}
//             onClick={() => setCurrentTab1(PermissionTableTabs.GROUPS)}
//           >
//             <UIText {...primaryTextProps} view="primary">
//               Группы
//             </UIText>
//           </div>
//         </div>
//         <div className="permission-table__controls-checkbox">
//           <UICheckbox
//             checked={false}
//             label="Показать права на вышестоящие элементы"
//             onChange={() => {}}
//             size="xs"
//           />
//         </div>
//         <div className="permission-table__controls-button">
//           <UIButton
//             label={"Добавить"}
//             iconLeft={IconAdd}
//             onClick={openAddPanel}
//             view="primary"
//           />
//         </div>
//       </div>
//       <div className="permission-table__table">
//         <table>
//           <thead>
//             <tr>
//               {columns.map((col) => {
//                 return (
//                   <th key={col.accessor}>
//                     <UIText {...smallTextProps} view="primary">
//                       {currentTab === PermissionTableTabs.USERS &&
//                       col.type === PermissionTableColType.INFO
//                         ? col.header2
//                         : col.header}
//                     </UIText>
//                   </th>
//                 );
//               })}
//             </tr>
//           </thead>
//           <tbody>
//             {data.items.map((item) => {
//               return (
//                 <tr key={item.id}>
//                   {columns.map((col) => {
//                     return (
//                       <td key={col.accessor} data-label={col.accessor}>
//                         {(() => {
//                           switch (col.type) {
//                             case PermissionTableColType.INFO:
//                               return <p>{item.principalName}</p>;
//                             case PermissionTableColType.DATE:
//                               return <p>Date</p>;
//                             default:
//                               return (
//                                 <UICheckbox
//                                   checked={item.actions.includes(col.accessor)}
//                                   // label={col.accessor}
//                                   onChange={() => {}}
//                                   size="xs"
//                                 />
//                               );
//                           }
//                         })()}
//                       </td>
//                     );
//                   })}
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>
//       {/* <div className="permission-table__table">
//         <div className="permission-table__table-head">
//           <div className="permission-table__table-row">
//             {columns.map((col) => {
//               return (
//                 <div key={col.accessor} className="permission-table__table-col">
//                   <UIText {...smallTextProps} view="primary">
//                     {col.header}
//                   </UIText>
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//         <div className="permission-table__table-items">
//           <div className="permission-table__table-item">
//             {data.items.map((item) => {
//               return (
//                 <div key={item.id} className="permission-table__table-row">
//                   {columns.map((col) => {
//                     return (
//                       <div
//                         key={col.accessor}
//                         className="permission-table__table-col"
//                         style={{ padding: "16px 0px" }}
//                       >
//                         <UICheckbox
//                           checked={item.actions.includes(col.accessor)}
//                           // label={col.accessor}
//                           onChange={() => {}}
//                           size="xs"
//                         />
//                       </div>
//                     );
//                   })}
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       </div> */}
//     </div>
//   );
// };

export const Plug = () => {
  return (
    <></>
  );
};
