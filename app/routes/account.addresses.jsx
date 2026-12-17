import {useLocale} from '~/lib/i18n';
import {
  data,
  Form,
  useActionData,
  useNavigation,
  useOutletContext,
} from 'react-router';
import {
  UPDATE_ADDRESS_MUTATION,
  DELETE_ADDRESS_MUTATION,
  CREATE_ADDRESS_MUTATION,
} from '~/graphql/customer-account/CustomerAddressMutations';

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [
    {
      title: 'Addresses',
    },
  ];
};

/**
 * @param {Route.LoaderArgs}
 */
export async function loader({context}) {
  await context.customerAccount.handleAuthStatus();
  return {};
}

/**
 * @param {Route.ActionArgs}
 */
export async function action({request, context}) {
  const {customerAccount} = context;
  if (request.headers.get('Origin') !== new URL(request.url).origin) {
    return data({error: {form: 'Please reload this page and try again.'}}, {
      status: 403, headers: {'Cache-Control': 'private, no-store'},
    });
  }
  try {
    const form = await request.formData();
    const addressId = form.has('addressId')
      ? String(form.get('addressId'))
      : null;
    if (!addressId) {
      throw new Error('You must provide an address id.');
    }

    // this will ensure redirecting to login never happen for mutatation
    const isLoggedIn = await customerAccount.isLoggedIn();
    if (!isLoggedIn) {
      return data(
        {
          error: {
            [addressId]: 'Unauthorized',
          },
        },
        {
          status: 401,
        },
      );
    }
    const defaultAddress = form.has('defaultAddress')
      ? String(form.get('defaultAddress')) === 'on'
      : false;
    const address = {};
    const keys = [
      'address1',
      'address2',
      'city',
      'company',
      'territoryCode',
      'firstName',
      'lastName',
      'phoneNumber',
      'zoneCode',
      'zip',
    ];
    for (const key of keys) {
      const value = form.get(key);
      if (typeof value === 'string') {
        address[key] = value;
      }
    }
    switch (request.method) {
      case 'POST': {
        // handle new address creation
        try {
          const {data, errors} = await customerAccount.mutate(
            CREATE_ADDRESS_MUTATION,
            {
              variables: {
                address,
                defaultAddress,
                language: customerAccount.i18n.language,
              },
            },
          );
          if (errors?.length) {
            throw new Error(errors[0].message);
          }
          if (data?.customerAddressCreate?.userErrors?.length) {
            throw new Error(data?.customerAddressCreate?.userErrors[0].message);
          }
          if (!data?.customerAddressCreate?.customerAddress) {
            throw new Error('Customer address create failed.');
          }
          return {
            error: null,
            createdAddress: data?.customerAddressCreate?.customerAddress,
            defaultAddress,
          };
        } catch (error) {
          if (error instanceof Error) {
            return data(
              {
                error: {
                  [addressId]: error.message,
                },
              },
              {
                status: 400,
              },
            );
          }
          return data(
            {
              error: {
                [addressId]: error,
              },
            },
            {
              status: 400,
            },
          );
        }
      }
      case 'PUT': {
        // handle address updates
        try {
          const {data, errors} = await customerAccount.mutate(
            UPDATE_ADDRESS_MUTATION,
            {
              variables: {
                address,
                addressId: decodeURIComponent(addressId),
                defaultAddress,
                language: customerAccount.i18n.language,
              },
            },
          );
          if (errors?.length) {
            throw new Error(errors[0].message);
          }
          if (data?.customerAddressUpdate?.userErrors?.length) {
            throw new Error(data?.customerAddressUpdate?.userErrors[0].message);
          }
          if (!data?.customerAddressUpdate?.customerAddress) {
            throw new Error('Customer address update failed.');
          }
          return {
            error: null,
            updatedAddress: address,
            defaultAddress,
          };
        } catch (error) {
          if (error instanceof Error) {
            return data(
              {
                error: {
                  [addressId]: error.message,
                },
              },
              {
                status: 400,
              },
            );
          }
          return data(
            {
              error: {
                [addressId]: error,
              },
            },
            {
              status: 400,
            },
          );
        }
      }
      case 'DELETE': {
        // handles address deletion
        try {
          const {data, errors} = await customerAccount.mutate(
            DELETE_ADDRESS_MUTATION,
            {
              variables: {
                addressId: decodeURIComponent(addressId),
                language: customerAccount.i18n.language,
              },
            },
          );
          if (errors?.length) {
            throw new Error(errors[0].message);
          }
          if (data?.customerAddressDelete?.userErrors?.length) {
            throw new Error(data?.customerAddressDelete?.userErrors[0].message);
          }
          if (!data?.customerAddressDelete?.deletedAddressId) {
            throw new Error('Customer address delete failed.');
          }
          return {
            error: null,
            deletedAddress: addressId,
          };
        } catch (error) {
          if (error instanceof Error) {
            return data(
              {
                error: {
                  [addressId]: error.message,
                },
              },
              {
                status: 400,
              },
            );
          }
          return data(
            {
              error: {
                [addressId]: error,
              },
            },
            {
              status: 400,
            },
          );
        }
      }
      default: {
        return data(
          {
            error: {
              [addressId]: 'Method not allowed',
            },
          },
          {
            status: 405,
          },
        );
      }
    }
  } catch (error) {
    if (error instanceof Error) {
      return data(
        {
          error: error.message,
        },
        {
          status: 400,
        },
      );
    }
    return data(
      {
        error,
      },
      {
        status: 400,
      },
    );
  }
}
export default function Addresses() {
  const {t} = useLocale();
  const {customer} = useOutletContext();
  const {defaultAddress, addresses} = customer;
  return (
    <div className="account-addresses">
      <h2>{t('Addresses')}</h2>
      <br />
      <div>
        <div>
          <legend>{t('Create address')}</legend>
          <NewAddressForm key={addresses.nodes.length} />
        </div>
        <br />
        <hr />
        <br />
        {t(
          !addresses.nodes.length ? (
            <p>{t('You have no addresses saved.')}</p>
          ) : (
            <ExistingAddresses
              addresses={addresses}
              defaultAddress={defaultAddress}
            />
          ),
        )}
      </div>
    </div>
  );
}
function NewAddressForm() {
  const {t} = useLocale();
  const newAddress = {
    address1: '',
    address2: '',
    city: '',
    company: '',
    territoryCode: '',
    firstName: '',
    id: 'new',
    lastName: '',
    phoneNumber: '',
    zoneCode: '',
    zip: '',
  };
  return (
    <AddressForm
      addressId={'NEW_ADDRESS_ID'}
      address={newAddress}
      defaultAddress={null}
    >
      {({stateForMethod}) => (
        <div>
          <button
            disabled={stateForMethod('POST') !== 'idle'}
            formMethod="POST"
            type="submit"
          >
            {t(stateForMethod('POST') !== 'idle' ? 'Creating' : 'Create')}
          </button>
        </div>
      )}
    </AddressForm>
  );
}

/**
 * @param {Pick<CustomerFragment, 'addresses' | 'defaultAddress'>}
 */
function ExistingAddresses({addresses, defaultAddress}) {
  const {t} = useLocale();
  return (
    <div>
      <legend>{t('Existing addresses')}</legend>
      {addresses.nodes.map((address) => (
        <AddressForm
          key={address.id}
          addressId={address.id}
          address={address}
          defaultAddress={defaultAddress}
        >
          {({stateForMethod}) => (
            <div>
              <button
                disabled={stateForMethod('PUT') !== 'idle'}
                formMethod="PUT"
                type="submit"
              >
                {t(stateForMethod('PUT') !== 'idle' ? 'Saving' : 'Save')}
              </button>
              <button
                disabled={stateForMethod('DELETE') !== 'idle'}
                formMethod="DELETE"
                type="submit"
              >
                {t(stateForMethod('DELETE') !== 'idle' ? 'Deleting' : 'Delete')}
              </button>
            </div>
          )}
        </AddressForm>
      ))}
    </div>
  );
}

/**
 * @param {{
 *   addressId: AddressFragment['id'];
 *   address: CustomerAddressInput;
 *   defaultAddress: CustomerFragment['defaultAddress'];
 *   children: (props: {
 *     stateForMethod: (method: 'PUT' | 'POST' | 'DELETE') => Fetcher['state'];
 *   }) => React.ReactNode;
 * }}
 */
export function AddressForm({addressId, address, defaultAddress, children}) {
  const {t} = useLocale();
  const {state, formMethod} = useNavigation();
  /** @type {ActionReturnData} */
  const action = useActionData();
  const error = action?.error?.[addressId];
  const isDefaultAddress = defaultAddress?.id === addressId;
  return (
    <Form id={addressId}>
      <fieldset>
        <input type="hidden" name="addressId" defaultValue={addressId} />
        <label htmlFor="firstName">{t('First name*')}</label>
        <input
          data-clarity-mask="true"
          aria-label={t('First name')}
          autoComplete="given-name"
          defaultValue={address?.firstName ?? ''}
          id="firstName"
          name="firstName"
          placeholder={t('First name')}
          required
          type="text"
        />
        <label htmlFor="lastName">{t('Last name*')}</label>
        <input
          data-clarity-mask="true"
          aria-label={t('Last name')}
          autoComplete="family-name"
          defaultValue={address?.lastName ?? ''}
          id="lastName"
          name="lastName"
          placeholder={t('Last name')}
          required
          type="text"
        />
        <label htmlFor="company">{t('Company')}</label>
        <input
          data-clarity-mask="true"
          aria-label={t('Company')}
          autoComplete="organization"
          defaultValue={address?.company ?? ''}
          id="company"
          name="company"
          placeholder={t('Company')}
          type="text"
        />
        <label htmlFor="address1">{t('Address line*')}</label>
        <input
          data-clarity-mask="true"
          aria-label={t('Address line 1')}
          autoComplete="address-line1"
          defaultValue={address?.address1 ?? ''}
          id="address1"
          name="address1"
          placeholder={t('Address line 1*')}
          required
          type="text"
        />
        <label htmlFor="address2">{t('Address line 2')}</label>
        <input
          data-clarity-mask="true"
          aria-label={t('Address line 2')}
          autoComplete="address-line2"
          defaultValue={address?.address2 ?? ''}
          id="address2"
          name="address2"
          placeholder={t('Address line 2')}
          type="text"
        />
        <label htmlFor="city">{t('City*')}</label>
        <input
          data-clarity-mask="true"
          aria-label={t('City')}
          autoComplete="address-level2"
          defaultValue={address?.city ?? ''}
          id="city"
          name="city"
          placeholder={t('City')}
          required
          type="text"
        />
        <label htmlFor="zoneCode">{t('State / Province*')}</label>
        <input
          data-clarity-mask="true"
          aria-label={t('State/Province')}
          autoComplete="address-level1"
          defaultValue={address?.zoneCode ?? ''}
          id="zoneCode"
          name="zoneCode"
          placeholder={t('State / Province')}
          required
          type="text"
        />
        <label htmlFor="zip">{t('Zip / Postal Code*')}</label>
        <input
          data-clarity-mask="true"
          aria-label={t('Zip')}
          autoComplete="postal-code"
          defaultValue={address?.zip ?? ''}
          id="zip"
          name="zip"
          placeholder={t('Zip / Postal Code')}
          required
          type="text"
        />
        <label htmlFor="territoryCode">{t('Country Code*')}</label>
        <input
          data-clarity-mask="true"
          aria-label={t('Country code')}
          autoComplete="country"
          defaultValue={address?.territoryCode ?? ''}
          id="territoryCode"
          name="territoryCode"
          placeholder={t('Country')}
          required
          type="text"
          maxLength={2}
        />
        <label htmlFor="phoneNumber">{t('Phone')}</label>
        <input
          data-clarity-mask="true"
          aria-label={t('Phone Number')}
          autoComplete="tel"
          defaultValue={address?.phoneNumber ?? ''}
          id="phoneNumber"
          name="phoneNumber"
          placeholder={t('+16135551111')}
          pattern="^\+?[1-9]\d{3,14}$"
          type="tel"
        />
        <div>
          <input
            data-clarity-mask="true"
            defaultChecked={isDefaultAddress}
            id="defaultAddress"
            name="defaultAddress"
            type="checkbox"
          />
          <label htmlFor="defaultAddress">{t('Set as default address')}</label>
        </div>
        {t(
          error ? (
            <p>
              <mark>
                <small>{t(error)}</small>
              </mark>
            </p>
          ) : (
            <br />
          ),
        )}
        {children({
          stateForMethod: (method) => (formMethod === method ? state : 'idle'),
        })}
      </fieldset>
    </Form>
  );
}

/**
 * @typedef {{
 *   addressId?: string | null;
 *   createdAddress?: AddressFragment;
 *   defaultAddress?: string | null;
 *   deletedAddress?: string | null;
 *   error: Record<AddressFragment['id'], string> | null;
 *   updatedAddress?: AddressFragment;
 * }} ActionResponse
 */

/** @typedef {import('@shopify/hydrogen/customer-account-api-types').CustomerAddressInput} CustomerAddressInput */
/** @typedef {import('customer-accountapi.generated').AddressFragment} AddressFragment */
/** @typedef {import('customer-accountapi.generated').CustomerFragment} CustomerFragment */
/** @template T @typedef {import('react-router').Fetcher<T>} Fetcher */
/** @typedef {import('./+types/account.addresses').Route} Route */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
/** @typedef {ReturnType<typeof useActionData<typeof action>>} ActionReturnData */
