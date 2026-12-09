import {receiveCheckoutDiagnostic} from '~/lib/checkout-diagnostics.server';

export const loader = ({request}) => receiveCheckoutDiagnostic(request);
export const action = ({request}) => receiveCheckoutDiagnostic(request);
