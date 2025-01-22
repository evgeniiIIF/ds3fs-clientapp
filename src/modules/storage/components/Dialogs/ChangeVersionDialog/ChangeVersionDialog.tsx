import React from "react";
import { IconClose } from "@consta/icons/IconClose";
import { Modal } from "@consta/uikit/Modal";
import { UIButton } from "@UIKit";
import { useTranslation } from "react-i18next";
import { BucketFileInfo } from "@storage/models";

interface ChangeFileVersionProps {
	onClose: () => void;
	file: BucketFileInfo;
	changeVersionId: {index: number, id: string} | undefined;
}

export const ChangeFileVersion: React.FC<ChangeFileVersionProps> = ({onClose, file, changeVersionId}) => {

	const { t } = useTranslation();
	const isOpen = changeVersionId ? true : false;
	const handlerChangeVersion = (versionId: string | undefined) => {
		console.log('changeId', versionId, file);
	}

	return (
		<Modal
			isOpen={isOpen}
			hasOverlay
			onClickOutside={onClose}
			onEsc={onClose}
			className="modal-ui modal-confirm"
		>
			<div className="modal-ui__header">
				<span className="modal-ui__header__title">{t("fileVersion.change_version")} {file.name}</span>
				<button className="ui-modal__close" onClick={onClose}>
					<IconClose view="primary" size="s" />
				</button>
			</div>
			<div className="modal-ui__body">
				<div className="modal-ui__body__text">
					{t("fileVersion.change_version_dialog", {
						curVersion: file.versions.length,
						newVersion: changeVersionId?.index,
					})}
				</div>
			</div>
			<div className="modal-ui__footer">
				<UIButton
					label={t("buttons.no")}
					onClick={onClose}
					view="ghost"
					customVariant="gray"
				/>
				<UIButton
					label={t("buttons.yes")}
					onClick={() => handlerChangeVersion(changeVersionId?.id)}
					view="primary"
					customVariant="green"
				/>
			</div>
		</Modal>
	);
};