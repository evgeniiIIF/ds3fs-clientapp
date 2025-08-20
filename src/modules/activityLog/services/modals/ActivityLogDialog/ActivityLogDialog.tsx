import { ActivityLog } from "@activityLog/components/ActivityLog/ActivityLog";
import { ModalWindow } from "@share/services/modals/components/modalWindow/ModalWindow";
import { FC } from "react";

interface ActivityLogDialogProps {
  closeDialog: () => void;
}

export const ActivityLogDialog: FC<ActivityLogDialogProps> = ({ closeDialog }) => {
  return (
    <ModalWindow onClose={closeDialog}>
      <ActivityLog />
    </ModalWindow>
  );
};