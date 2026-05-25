using Grpc.Net.Client;
using Grpc.Core;
using Openmacro.V1;

namespace OpenMacro.Sdk;

public sealed class ExpansionApi
{
    private readonly Openmacro.V1.ExpansionService.ExpansionServiceClient _client;
    private readonly OpenMacroClientOptions _options;

    internal ExpansionApi(GrpcChannel channel, OpenMacroClientOptions options)
    {
        _client = new Openmacro.V1.ExpansionService.ExpansionServiceClient(channel);
        _options = options;
    }

    public async Task<TriggerResponse> TriggerAsync(TriggerRequest request, CancellationToken cancellationToken = default)
    {
        return await _client.TriggerExpansionAsync(request, deadline: DateTime.UtcNow.Add(_options.DefaultTimeout), cancellationToken: cancellationToken);
    }

    public AsyncServerStreamingCall<ExpansionEvent> Watch(CancellationToken cancellationToken = default)
    {
        return _client.WatchExpansions(new WatchRequest(), deadline: DateTime.UtcNow.Add(_options.DefaultTimeout), cancellationToken: cancellationToken);
    }
}
