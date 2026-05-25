using Grpc.Net.Client;
using Openmacro.V1;

namespace OpenMacro.Sdk;

public sealed class SnippetApi
{
    private readonly Openmacro.V1.SnippetService.SnippetServiceClient _client;
    private readonly OpenMacroClientOptions _options;

    internal SnippetApi(GrpcChannel channel, OpenMacroClientOptions options)
    {
        _client = new SnippetService.SnippetServiceClient(channel);
        _options = options;
    }

    public async Task<Snippet> CreateAsync(CreateSnippetRequest request, CancellationToken cancellationToken = default)
    {
        return await _client.CreateSnippetAsync(request, deadline: DateTime.UtcNow.Add(_options.DefaultTimeout), cancellationToken: cancellationToken);
    }

    public async Task<IReadOnlyList<Snippet>> ListAsync(ListSnippetsRequest request, CancellationToken cancellationToken = default)
    {
        var response = await _client.ListSnippetsAsync(request, deadline: DateTime.UtcNow.Add(_options.DefaultTimeout), cancellationToken: cancellationToken);
        return response.Snippets;
    }
}
