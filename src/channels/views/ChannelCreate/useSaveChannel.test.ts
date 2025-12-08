import { useUser } from "@dashboard/auth";
import { extractMutationErrors } from "@dashboard/misc";
import { act,renderHook } from "@testing-library/react-hooks";

import { calculateItemsOrderMoves } from "../ChannelDetails/handlers";
import { useSaveChannel } from "./useSaveChannel";

// Mocks globales
jest.mock("@dashboard/misc", () => ({
  extractMutationErrors: jest.fn(),
}));
jest.mock("../ChannelDetails/handlers", () => ({
  calculateItemsOrderMoves: jest.fn(() => ["moves"]),
}));
jest.mock("@dashboard/auth", () => ({
  useUser: jest.fn(),
}));

const mockCreateChannel = jest.fn();
const mockReorderChannelWarehouses = jest.fn();

const defaultInput = {
  name: "test channel",
  slug: "test",
  currencyCode: "USD",
  defaultCountry: "US",
} as any;
const defaultWarehousesToDisplay = [{ id: "w1" }, { id: "w2" }] as any;

describe("useSaveChannel", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useUser as jest.Mock).mockReturnValue({});
  });

  it("llama createChannel y retorna errores si existen", async () => {
    const mockErrors = [{ message: "Error" }];
    // Promesa simulada de createChannel

    mockCreateChannel.mockResolvedValueOnce({
      data: { channelCreate: { channel: { warehouses: [], id: null } } },
    });
    (extractMutationErrors as jest.Mock).mockResolvedValueOnce(mockErrors);

    const { result } = renderHook(() =>
      useSaveChannel({
        createChannel: mockCreateChannel,
        reorderChannelWarehouses: mockReorderChannelWarehouses,
      }),
    );

    let errors;

    await act(async () => {
      errors = await result.current(defaultInput, defaultWarehousesToDisplay);
    });

    expect(mockCreateChannel).toHaveBeenCalledWith({ variables: { input: defaultInput } });
    expect(errors).toEqual(mockErrors);
    expect(mockReorderChannelWarehouses).not.toHaveBeenCalled();
  });

  it("ejecuta moves y reorder cuando no hay errores y hay channelId", async () => {
    // Sin errores, con ID
    mockCreateChannel.mockResolvedValueOnce({
      data: { channelCreate: { channel: { id: "ch1", warehouses: ["wA", "wB"] } } },
    });
    (extractMutationErrors as jest.Mock).mockResolvedValueOnce(undefined);

    const mockRefetchUser = jest.fn();

    (useUser as jest.Mock).mockReturnValue({ refetchUser: mockRefetchUser });

    const { result } = renderHook(() =>
      useSaveChannel({
        createChannel: mockCreateChannel,
        reorderChannelWarehouses: mockReorderChannelWarehouses,
      }),
    );

    await act(async () => {
      await result.current(defaultInput, defaultWarehousesToDisplay);
    });

    expect(calculateItemsOrderMoves).toHaveBeenCalledWith(["wA", "wB"], defaultWarehousesToDisplay);
    expect(mockReorderChannelWarehouses).toHaveBeenCalledWith({
      variables: { channelId: "ch1", moves: ["moves"] },
    });
    expect(mockRefetchUser).toHaveBeenCalled();
  });

  it("no llama reorder si no hay channelId en datos", async () => {
    mockCreateChannel.mockResolvedValueOnce({
      data: { channelCreate: { channel: { id: null, warehouses: ["wX"] } } },
    });
    (extractMutationErrors as jest.Mock).mockResolvedValueOnce(undefined);

    const { result } = renderHook(() =>
      useSaveChannel({
        createChannel: mockCreateChannel,
        reorderChannelWarehouses: mockReorderChannelWarehouses,
      }),
    );

    await act(async () => {
      await result.current(defaultInput, defaultWarehousesToDisplay);
    });

    expect(mockReorderChannelWarehouses).not.toHaveBeenCalled();
  });

  it("no llama refetchUser si el usuario no lo tiene", async () => {
    mockCreateChannel.mockResolvedValueOnce({
      data: { channelCreate: { channel: { id: "ch1", warehouses: ["w1"] } } },
    });
    (extractMutationErrors as jest.Mock).mockResolvedValueOnce(undefined);

    // No refetchUser en usuario
    (useUser as jest.Mock).mockReturnValue({});

    const { result } = renderHook(() =>
      useSaveChannel({
        createChannel: mockCreateChannel,
        reorderChannelWarehouses: mockReorderChannelWarehouses,
      }),
    );

    await act(async () => {
      await result.current(defaultInput, defaultWarehousesToDisplay);
    });

    // No debe lanzar error ni llamar refetchUser
    expect(mockReorderChannelWarehouses).toHaveBeenCalled();
  });
});