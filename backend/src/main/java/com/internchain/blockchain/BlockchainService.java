package com.internchain.blockchain;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.web3j.crypto.Credentials;
import org.web3j.protocol.Web3j;
import org.web3j.protocol.http.HttpService;
import org.web3j.tx.gas.StaticGasProvider;

import java.math.BigInteger;

@Service
public class BlockchainService {

    @Value("${web3.rpc-url}")
    private String rpcUrl;

    @Value("${web3.private-key}")
    private String privateKey;

    @Value("${web3.contract-address}")
    private String contractAddress;

    private static final BigInteger GAS_PRICE = BigInteger.valueOf(20_000_000_000L); // 20 Gwei
    private static final BigInteger GAS_LIMIT = BigInteger.valueOf(3_000_000L);

    public String registerHashOnChain(String hash) {
        try {
            Web3j web3j = Web3j.build(new HttpService(rpcUrl));
            Credentials credentials = Credentials.create(privateKey);
            CertificateRegistry contract = new CertificateRegistry(
                    contractAddress, web3j, credentials,
                    new StaticGasProvider(GAS_PRICE, GAS_LIMIT)
            );

            boolean alreadyRegistered = contract.verifyHash(hash);
            if (alreadyRegistered) {
                return "ALREADY_REGISTERED";
            }

            return contract.registerHash(hash);
        } catch (Exception e) {
            throw new RuntimeException("Blockchain registration failed: " + e.getMessage(), e);
        }
    }

    public boolean verifyHashOnChain(String hash) {
        try {
            Web3j web3j = Web3j.build(new HttpService(rpcUrl));
            Credentials credentials = Credentials.create(privateKey);
            CertificateRegistry contract = new CertificateRegistry(
                    contractAddress, web3j, credentials,
                    new StaticGasProvider(GAS_PRICE, GAS_LIMIT)
            );
            return contract.verifyHash(hash);
        } catch (Exception e) {
            throw new RuntimeException("Blockchain verification failed: " + e.getMessage(), e);
        }
    }
}