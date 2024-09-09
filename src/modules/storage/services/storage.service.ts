import { ProxyBase } from "../../../api/proxyBase";
import * as minio from 'minio';

export class StorageService extends ProxyBase {
}

const mc = new minio.Client({
    endPoint: "localhost",
    useSSL: false,
    port: 9000,
    accessKey: "k1RTINTdYtaC5rHZ",
    secretKey: "14yGhnrcfiefBaQbga55pkNBMvU5StSO"
});

export default mc