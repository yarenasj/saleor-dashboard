import { calculateItemsOrderMoves } from "@dashboard/channels/views/ChannelDetails/handlers";
import { useChannelReorderWarehousesMutation } from "@dashboard/graphql";
import useNotifier from "@dashboard/hooks/useNotifier";
import getChannelsErrorMessage from "@dashboard/utils/errors/channels";
import { act,renderHook } from "@testing-library/react-hooks";

import { useChannelWarehousesReorder } from "./useChannelWarehouseReorder";

// Mocks de dependencias
jest.mock("@dashboard/channels/views/ChannelDetails/handlers", () => ({
  calculateItemsOrderMoves: jest.fn(),
}));
jest.mock("@dashboard/hooks/useNotifier", () => jest.fn());
jest.mock("@dashboard/graphql", () => ({
  useChannelReorderWarehousesMutation: jest.fn(),
}));
jest.mock("@dashboard/utils/errors/channels", () => jest.fn());
jest.mock("react-intl", () => ({
  useIntl: jest.fn(() => "MOCK_INTL"),
}));

describe("useChannelWarehousesReorder", () => {
  const mockNotify = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useNotifier as jest.Mock).mockReturnValue(mockNotify);
    (getChannelsErrorMessage as jest.Mock).mockImplementation((e, intl) => `Error: ${e.code}`);
  });

  it("no llama reorderChannelWarehouses si moves está vacío", () => {
    (calculateItemsOrderMoves as jest.Mock).mockReturnValue([]);
    // Simula la mutación con resolved prom
    (useChannelReorderWarehousesMutation as jest.Mock).mockReturnValue([jest.fn(), {}]);

    const { result } = renderHook(() => useChannelWarehousesReorder());

    const ret = result.current.reorderChannelWarehouses({
      warehousesToDisplay: [],
      warehouses: [],
      channelId: "chA",
    });

    expect(ret).toBeUndefined();
  });

  it("llama la mutation con moves y channelId", async () => {
    (calculateItemsOrderMoves as jest.Mock).mockReturnValue([{ id: 1 }]);

    const mutationFn = jest.fn().mockResolvedValue("done");

    (useChannelReorderWarehousesMutation as jest.Mock).mockReturnValue([mutationFn, {}]);

    const { result } = renderHook(() => useChannelWarehousesReorder());

    let promise;

    await act(async () => {
      promise = result.current.reorderChannelWarehouses({
        warehousesToDisplay: [{ id: "w1" }] as any,
        warehouses: [{ id: "w2" }] as any,
        channelId: "chB",
      });

      if (promise) await promise;
    });

    expect(mutationFn).toHaveBeenCalledWith({
      variables: { channelId: "chB", moves: [{ id: 1 }] },
    });
  });

  it("notifica errores devueltos en onCompleted de la mutation", async () => {
    (calculateItemsOrderMoves as jest.Mock).mockReturnValue([{ id: 2 }]);

    let handlerOnCompleted;
    // El primer elemento del array del hook es la mutation, el segundo las opciones.

    (useChannelReorderWarehousesMutation as jest.Mock).mockImplementation(opts => {
      handlerOnCompleted = opts.onCompleted;

      return [jest.fn(), {}];
    });

    renderHook(() => useChannelWarehousesReorder());

    // Simula datos de respuesta con errores
    act(() => {
      handlerOnCompleted({
        channelReorderWarehouses: {
          errors: [{ code: "PERMISSION_DENIED" }]
        }
      });
    });

    expect(getChannelsErrorMessage).toHaveBeenCalledWith({ code: "PERMISSION_DENIED" }, "MOCK_INTL");
    expect(mockNotify).toHaveBeenCalledWith({
      status: "error",
      text: "Error: PERMISSION_DENIED",
    });
  });

  it("no notifica si no hay errores en onCompleted", () => {
    (calculateItemsOrderMoves as jest.Mock).mockReturnValue([{ id: 1 }]);

    let handlerOnCompleted;

    (useChannelReorderWarehousesMutation as jest.Mock).mockImplementation(opts => {
      handlerOnCompleted = opts.onCompleted;

      return [jest.fn(), {}];
    });

    renderHook(() => useChannelWarehousesReorder());

    // Simula datos de respuesta sin errores
    act(() => {
      handlerOnCompleted({
        channelReorderWarehouses: {
          errors: []
        }
      });
    });

    expect(mockNotify).not.toHaveBeenCalled();
  });
});