using Grpc.Net.Client;

namespace OpenMacro.Sdk;

/// <summary>
/// Configuration options for <see cref="OpenMacroClient"/>.
/// </summary>
public sealed record OpenMacroClientOptions
{
    /// <summary>
    /// The gRPC endpoint of the OpenMacro daemon.
    /// Example: <c>http://localhost:50051</c>
    /// </summary>
    public required string Endpoint { get; init; }

    /// <summary>
    /// Default timeout for unary RPC calls.
    /// Defaults to 5 seconds.
    /// </summary>
    public TimeSpan DefaultTimeout { get; init; } = TimeSpan.FromSeconds(5);
}

/// <summary>
/// Main entry-point for the OpenMacro C# SDK.
///
/// <example>
/// <code>
/// await using var client = await OpenMacroClient.ConnectAsync("http://localhost:50051");
/// </code>
/// </example>
/// </summary>
public sealed class OpenMacroClient : IAsyncDisposable
{
    private readonly GrpcChannel _channel;

    /// <summary>The options this client was created with.</summary>
    public OpenMacroClientOptions Options { get; }
    public SnippetApi Snippets { get; }
    public ExpansionApi Expansions { get; }

    private OpenMacroClient(GrpcChannel channel, OpenMacroClientOptions options)
    {
        _channel = channel;
        Options = options;
        Snippets = new SnippetApi(channel, options);
        Expansions = new ExpansionApi(channel, options);
    }

    /// <summary>
    /// Connect to the OpenMacro daemon.
    /// </summary>
    /// <param name="endpoint">Host and port, e.g. <c>http://localhost:50051</c>.</param>
    /// <param name="cancellationToken">Cancellation token.</param>
    /// <returns>A connected <see cref="OpenMacroClient"/>.</returns>
    public static Task<OpenMacroClient> ConnectAsync(
        string endpoint,
        CancellationToken cancellationToken = default)
        => ConnectAsync(new OpenMacroClientOptions { Endpoint = endpoint }, cancellationToken);

    /// <summary>
    /// Connect to the OpenMacro daemon with custom options.
    /// </summary>
    public static async Task<OpenMacroClient> ConnectAsync(
        OpenMacroClientOptions options,
        CancellationToken cancellationToken = default)
    {
        var channel = GrpcChannel.ForAddress(options.Endpoint);

        // Phase 4: attempt a health check RPC here before returning.
        await Task.CompletedTask.WaitAsync(cancellationToken);

        return new OpenMacroClient(channel, options);
    }

    /// <inheritdoc/>
    public async ValueTask DisposeAsync()
    {
        await _channel.ShutdownAsync();
        _channel.Dispose();
    }
}
