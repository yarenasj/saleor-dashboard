import { AllocationStrategyEnum } from "@dashboard/graphql"; 
import { fireEvent,render } from "@testing-library/react";
import React from "react";

import { ChannelPermission } from "./ChannelPermission";


jest.mock("react-intl", () => ({
  useIntl: () => ({
    formatMessage: (msg: any) => msg.defaultMessage,
  }),
  defineMessages: (messages: any) => messages,
}));

jest.mock("@dashboard/utils/maps", () => ({
  mapNodeToChoice: (channels: any[]) =>
    channels.map(ch => ({
      label: ch.name,
      value: ch.id,
    })),
}));

jest.mock("@saleor/macaw-ui-next", () => ({
  Box: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  Checkbox: ({ children, checked, onCheckedChange, ...props }: any) =>
  <label>
    <input
      type="checkbox"
      checked={checked}
      onChange={e => onCheckedChange && onCheckedChange(e.target.checked)}
      {...props}
    />
    {children}
  </label>,
  Multiselect: ({ onChange, ...props }: any) => {
    lastOnChange = onChange;

    return <select data-test-id="channels" multiple {...props}></select>;
  },
  Text: ({ children, ...props }: any) => <span {...props}>{children}</span>,
}));

// Mensajes mock
jest.mock("./messages", () => ({
  messages: {
    title: { id: "title", defaultMessage: "Channel permissions" },
    allowAllChannels: { id: "allow", defaultMessage: "Allow all channels" },
    selectChannels: { id: "select", defaultMessage: "Select channels" },
    searchChannels: { id: "search", defaultMessage: "Search channels" },
  }
}));

let lastOnChange: any = null;

const allChannels = [
  {
    __typename: "Channel" as const,
    id: "ch1",
    name: "Canal Uno",
    slug: "canal-uno",
    currencyCode: "USD",
    isActive: true,
    hasOrders: false,
    defaultCountry: {
      __typename: "CountryDisplay" as const,
      code: "US",
      country: "United States"
    },
    stockSettings: {
      __typename: "StockSettings" as const,
      allocationStrategy: AllocationStrategyEnum.PRIORITIZE_SORTING_ORDER
    }
  },
  {
    __typename: "Channel" as const,
    id: "ch2",
    name: "Canal Dos",
    slug: "canal-dos",
    currencyCode: "EUR",
    isActive: false,
    hasOrders: false,
    defaultCountry: {
      __typename: "CountryDisplay" as const,
      code: "ES",
      country: "Spain"
    },
    stockSettings: {
      __typename: "StockSettings" as const,
      allocationStrategy: AllocationStrategyEnum.PRIORITIZE_SORTING_ORDER
    }
  },
];

describe("ChannelPermission", () => {
  it("muestra el título y descripción", () => {
    const { getByText } = render(
      <ChannelPermission
        selectedChannels={[]}
        allChannels={allChannels}
        description="Una descripción"
        hasAllChannels={true}
        disabled={false}
        disabledSelectAllChannels={false}
        onChannelChange={jest.fn()}
        onHasAllChannelsChange={jest.fn()}
      />
    );

    expect(getByText("Channel permissions")).toBeInTheDocument();
    expect(getByText("Una descripción")).toBeInTheDocument();
  });

  it("checkbox está deshabilitado según propiedades", () => {
    const { getByLabelText } = render(
      <ChannelPermission
        selectedChannels={[]}
        allChannels={allChannels}
        hasAllChannels={true}
        disabled={true}
        disabledSelectAllChannels={false}
        onChannelChange={jest.fn()}
        onHasAllChannelsChange={jest.fn()}
      />
    );
    const checkbox = getByLabelText("Allow all channels");

    expect(checkbox).toBeDisabled();
  });

  it("handler de checkbox se llama al click", () => {
    const onToggle = jest.fn();
    const { getByLabelText } = render(
      <ChannelPermission
        selectedChannels={[]}
        allChannels={allChannels}
        hasAllChannels={false}
        disabled={false}
        disabledSelectAllChannels={false}
        onChannelChange={jest.fn()}
        onHasAllChannelsChange={onToggle}
      />
    );
    const checkbox = getByLabelText("Allow all channels");

    fireEvent.click(checkbox);
    expect(onToggle).toHaveBeenCalled();
  });

  it("no muestra Multiselect si hasAllChannels es true", () => {
    const { queryByTestId } = render(
      <ChannelPermission
        selectedChannels={[]}
        allChannels={allChannels}
        hasAllChannels={true}
        disabled={false}
        disabledSelectAllChannels={false}
        onChannelChange={jest.fn()}
        onHasAllChannelsChange={jest.fn()}
      />
    );

    expect(queryByTestId("channels")).not.toBeInTheDocument();
  });

  it("muestra Multiselect y permite cambiar canales seleccionados", () => {
    const onChange = jest.fn();

    render(
        <ChannelPermission
        selectedChannels={["ch1"]}
        allChannels={allChannels}
        hasAllChannels={false}
        disabled={false}
        disabledSelectAllChannels={false}
        onChannelChange={onChange}
        onHasAllChannelsChange={jest.fn()}
        />
    );
    // Ahora lastOnChange estará seteado
    
    const newOptions = [{ label: "Canal Dos", value: "ch2" }];

    lastOnChange(newOptions);

    expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
        target: expect.objectContaining({
            name: "channels",
            value: ["ch2"],
        })
        })
    );
  });
});